import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
  InternalServerErrorException,
} from '@nestjs/common';
import { UslugaFilterDto } from './dto/usluga-filter.dto';
import { CreateUslugaDto } from './dto/create-usluga.dto';
import { formatDate } from 'src/common/utils/date-util';
import { Usluge } from './entities/usluge.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { UslugaZaposleni } from './entities/usluga-zaposleni.entity';
import { UslugaIzmene } from './entities/usluga-izmene.entity';

@Injectable()
export class UslugeService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Usluge)
    private readonly uslugaRepo: Repository<Usluge>,
    @InjectRepository(UslugaZaposleni)
    private readonly uslugaZaposleniRepo: Repository<UslugaZaposleni>,
    @InjectRepository(UslugaIzmene)
    private readonly uslugaIzmeneRepo: Repository<UslugaIzmene>,
  ) {}

  async getAllUsluge(filters: UslugaFilterDto) {
    const query = this.uslugaRepo.createQueryBuilder('u');

    if (filters.naziv) {
      query.andWhere('u.naziv ILIKE :naziv', { naziv: `%${filters.naziv}%` });
    }

    if (filters.kategorija) {
      query.andWhere('u.kategorija = :kat', { kat: filters.kategorija });
    }

    if (filters.max_cena) {
      query.andWhere('u.cena <= :maxCena', { maxCena: filters.max_cena });
    }

    const dozvoljenaPolja = ['naziv', 'cena', 'trajanje_usluge'];
    const sortField =
      filters.sort_by && dozvoljenaPolja.includes(filters.sort_by)
        ? `u.${filters.sort_by}`
        : 'u.naziv';

    const order = filters.order?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
    query.orderBy(sortField, order);

    const limit = 9;
    const currentPage = filters.page || 1;
    const skip = (currentPage - 1) * limit;

    query.skip(skip).take(limit);

    const [data, total] = await query.getManyAndCount();

    return {
      data,
      meta: {
        total,
        current_page: currentPage,
        per_page: limit,
        last_page: Math.ceil(total / limit),
      },
    };
  }

  async createUsluga(data: CreateUslugaDto) {
    const novaUsluga = this.uslugaRepo.create(data);

    try {
      return await this.uslugaRepo.save(novaUsluga);
    } catch (error) {
      throw new BadRequestException(
        'Greška pri kreiranju usluge: ' + error.message,
      );
    }
  }

  async procesuirajIzmenu(uslugaId: number, data: any, user: any) {
    if (user.type === 'vlasnica') {
      const usluga = await this.uslugaRepo.findOne({ where: { id: uslugaId } });

      if (!usluga) throw new NotFoundException('Usluga nije pronađena.');

      this.uslugaRepo.merge(usluga, data);
      const updated = await this.uslugaRepo.save(usluga);

      return { status: 'izvrseno', data: updated };
    }

    const prisustvo = await this.uslugaZaposleniRepo.findOne({
      where: {
        radnica_id: user.id,
        usluga_id: uslugaId,
      },
    });

    if (!prisustvo) {
      throw new ForbiddenException(
        'Nemate ovlašćenje da predlažete izmene za uslugu koju ne obavljate.',
      );
    }

    const novaIzmena = this.uslugaIzmeneRepo.create({
      usluga_id: uslugaId,
      user_id: user.id,
      novi_podaci: data,
      status: 'na_cekanju',
    });

    try {
      const izmena = await this.uslugaIzmeneRepo.save(novaIzmena);
      return { status: 'predlog_kreiran', data: izmena };
    } catch (error) {
      throw new BadRequestException(
        'Greška pri kreiranju predloga: ' + error.message,
      );
    }
  }

  async odobriIzmenu(izmenaId: number) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const izmena = await queryRunner.manager.findOne(UslugaIzmene, {
        where: { id: izmenaId },
      });

      if (!izmena) {
        throw new NotFoundException('Izmena nije pronađena.');
      }

      if (izmena.status === 'odobreno') {
        throw new BadRequestException('Ova izmena je već odobrena.');
      }

      const usluga = await queryRunner.manager.findOne(Usluge, {
        where: { id: izmena.usluga_id },
      });

      if (!usluga) {
        throw new NotFoundException(
          'Usluga na koju se izmena odnosi više ne postoji.',
        );
      }

      this.uslugaRepo.merge(usluga, izmena.novi_podaci);
      const sacuvanaUsluga = await queryRunner.manager.save(usluga);

      izmena.status = 'odobreno';
      await queryRunner.manager.save(izmena);

      await queryRunner.commitTransaction();

      return {
        success: true,
        message: 'Molba uspešno odobrena',
        usluga: sacuvanaUsluga,
      };
    } catch (err) {
      await queryRunner.rollbackTransaction();
      if (
        err instanceof NotFoundException ||
        err instanceof BadRequestException
      ) {
        throw err;
      }
      throw new InternalServerErrorException(
        'Greška pri odobravanju izmene: ' + err.message,
      );
    } finally {
      await queryRunner.release();
    }
  }

  async odbijIzmenu(izmenaId: number) {
    const result = await this.uslugaIzmeneRepo.update(izmenaId, {
      status: 'odbijeno',
    });

    if (result.affected === 0) {
      throw new NotFoundException('Izmena sa tim ID-em nije pronađena.');
    }

    return { success: true, message: 'Molba uspešno odbijena' };
  }

  async getSveIzmeneNaCekanju() {
    const izmene = await this.uslugaIzmeneRepo.find({
      where: { status: 'na_cekanju' },
      relations: ['usluga', 'profile'],
      order: {
        created_at: 'DESC',
      },
    });

    return izmene.map((izmena) => {
      const novi = izmena.novi_podaci;
      const staraUsluga = izmena.usluga;

      return {
        id: izmena.id,
        zaposleni: izmena.profile
          ? `${izmena.profile.ime} ${izmena.profile.prezime}`
          : 'Nepoznat zaposleni',

        originalni_podaci: {
          naziv: staraUsluga?.naziv,
          kategorija: staraUsluga?.kategorija,
          trajanje: staraUsluga?.trajanje_usluge,
          cena: staraUsluga?.cena ? parseFloat(staraUsluga.cena.toString()) : 0,
          opis: staraUsluga?.opis ?? null,
        },

        predlozeni_podaci: {
          naziv: novi.naziv,
          kategorija: novi.kategorija,
          trajanje: novi.trajanje_usluge,
          cena: novi.cena ? parseFloat(novi.cena.toString()) : 0,
          opis: novi.opis ?? null,
        },

        datum_slanja: formatDate(izmena.created_at),
      };
    });
  }
}
