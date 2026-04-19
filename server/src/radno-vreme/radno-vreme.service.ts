import { Injectable, BadRequestException } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { RadnoVreme } from './entities/radno-vreme.entity';
import { SacuvajRasporedDto } from './dto/sacuvaj-raspored.dto';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class RadnoVremeService {
  constructor(
    private readonly dataSource: DataSource,

    @InjectRepository(RadnoVreme)
    private readonly radnoVremeRepo: Repository<RadnoVreme>,
  ) {}

  async sacuvajRaspored(dto: SacuvajRasporedDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await queryRunner.manager.delete(RadnoVreme, { user_id: dto.user_id });

      const noviRaspored = dto.raspored.map((stavka: any) => {
        return queryRunner.manager.create(RadnoVreme, {
          user_id: dto.user_id,
          dan_u_nedelji: stavka.dan_u_nedelji,
          vreme_od: stavka.vreme_od,
          vreme_do: stavka.vreme_do,
          radi: stavka.radi,
        });
      });

      await queryRunner.manager.save(RadnoVreme, noviRaspored);

      await queryRunner.commitTransaction();
      return { success: true, message: 'Raspored uspesno sacuvan' };
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw new BadRequestException(
        'Greška pri čuvanju rasporeda: ' + err.message,
      );
    } finally {
      await queryRunner.release();
    }
  }

  async getNedeljniRaspored() {
    const podaci = await this.radnoVremeRepo.find({
      where: { radi: true },
      relations: ['profil'],
      order: {
        dan_u_nedelji: 'ASC',
        vreme_od: 'ASC',
      },
    });

    const daniNazivi = [
      'Nedelja',
      'Ponedeljak',
      'Utorak',
      'Sreda',
      'Četvrtak',
      'Petak',
      'Subota',
    ];

    return podaci.reduce((acc, curr) => {
      const dan = daniNazivi[curr.dan_u_nedelji];
      if (!acc[dan]) acc[dan] = [];

      acc[dan].push({
        ...curr,
        ime: curr.profil?.ime,
        prezime: curr.profil?.prezime,
      });

      return acc;
    }, {});
  }

  async getRasporedZaZaposlenog(userId: string) {
    const podaci = await this.radnoVremeRepo.find({
      where: { user_id: userId },
      order: {
        dan_u_nedelji: 'ASC',
      },
    });

    if (!podaci || podaci.length === 0) {
      return [];
    }

    const daniNazivi = [
      'Nedelja',
      'Ponedeljak',
      'Utorak',
      'Sreda',
      'Četvrtak',
      'Petak',
      'Subota',
    ];

    return podaci.map((item) => ({
      ...item,
      dan_naziv: daniNazivi[item.dan_u_nedelji],
    }));
  }
}
