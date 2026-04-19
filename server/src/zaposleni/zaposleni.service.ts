import { Injectable, BadRequestException } from '@nestjs/common';
import { ZaposleniFilterDto } from './dto/zaposleni-filter.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Profiles } from 'src/auth/entities/profile.entity';
import { DataSource, Repository } from 'typeorm';
import { UslugaZaposleni } from 'src/usluge/entities/usluga-zaposleni.entity';

@Injectable()
export class ZaposleniService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Profiles)
    private readonly profileRepo: Repository<Profiles>,
    @InjectRepository(UslugaZaposleni)
    private readonly uslugaZaposleniRepo: Repository<UslugaZaposleni>,
  ) {}

  async getAllZaposleni(filters: ZaposleniFilterDto) {
    const query = this.profileRepo
      .createQueryBuilder('profile')
      .leftJoinAndSelect('profile.zaposleni', 'z')
      .leftJoinAndSelect('z.sminkerke', 's')
      .leftJoinAndSelect('z.manikirke', 'm')
      .where('profile.type IN (:...types)', {
        types: ['sminkerka', 'manikirka'],
      });

    if (filters.ime) {
      query.andWhere('profile.ime ILIKE :ime', { ime: `%${filters.ime}%` });
    }
    if (filters.prezime) {
      query.andWhere('profile.prezime ILIKE :prezime', {
        prezime: `%${filters.prezime}%`,
      });
    }
    if (filters.email) {
      query.andWhere('profile.email ILIKE :email', {
        email: `%${filters.email}%`,
      });
    }
    if (filters.type) {
      query.andWhere('profile.type = :type', { type: filters.type });
    }
    if (filters.radni_staz !== undefined) {
      query.andWhere('z.radni_staz >= :staz', { staz: filters.radni_staz });
    }

    const limit = filters.per_page || 10;
    const page = filters.page || 1;
    const skip = (page - 1) * limit;

    query.skip(skip).take(limit);

    const order = filters.order === 'asc' ? 'ASC' : 'DESC';
    if (filters.sort_by === 'radni_staz') {
      query.orderBy('z.radni_staz', order);
    } else {
      const sortField = filters.sort_by
        ? `profile.${filters.sort_by}`
        : 'profile.prezime';
      query.orderBy(sortField, order);
    }

    const [data, total] = await query.getManyAndCount();

    return {
      data,
      meta: {
        total,
        page,
        last_page: Math.ceil(total / limit),
      },
    };
  }

  async getUslugeZaposlenog(userId: string, page = 1, limit = 10) {
    const qb = this.uslugaZaposleniRepo
      .createQueryBuilder('uz')
      .leftJoinAndSelect('uz.usluga', 'usluga')
      .where('uz.radnica_id = :userId', { userId })
      .skip((page - 1) * limit)
      .take(limit);

    const [veze, total] = await qb.getManyAndCount();

    const data = veze.map((v) => v.usluga);

    return {
      data,
      meta: {
        total,
        current_page: page,
        per_page: limit,
        last_page: Math.ceil(total / limit),
      },
    };
  }

  async syncUsluge(userId: string, uslugaIds: number[]) {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await queryRunner.manager.delete('usluga_zaposleni', {
        radnica_id: userId,
      });

      if (uslugaIds && uslugaIds.length > 0) {
        const noveVeze = uslugaIds.map((id) => {
          return queryRunner.manager.create('UslugaZaposleni', {
            radnica_id: userId,
            usluga_id: id,
          });
        });

        await queryRunner.manager.save('UslugaZaposleni', noveVeze);
      }

      await queryRunner.commitTransaction();
      return { success: true };
    } catch (err) {
      await queryRunner.rollbackTransaction();
      console.error('System Error during sync:', err);
      throw new BadRequestException(
        'Neuspešna sinhronizacija usluga: ' + err.message,
      );
    } finally {
      await queryRunner.release();
    }
  }
}
