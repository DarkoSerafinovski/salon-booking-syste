import {
  Injectable,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Profiles } from './entities/profile.entity';
import { DataSource, Repository } from 'typeorm';
import { Zaposleni } from 'src/zaposleni/entities/zaposleni.entity';
import { Sminkerke } from 'src/zaposleni/entities/sminkerka.entity';
import { Manikirke } from 'src/zaposleni/entities/manikirka.entity';
import { UserType } from './dto/sign-up.dto';
import { SupabaseService } from 'src/supabase/supabase.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly supabase: SupabaseService,
    private readonly dataSource: DataSource,

    @InjectRepository(Profiles)
    private readonly profileRepo: Repository<Profiles>,
  ) {}

  async registerEmployee(dto: CreateEmployeeDto) {
    const { data, error } =
      await this.supabase.adminClient.auth.admin.createUser({
        email: dto.email,
        password: dto.password,
        email_confirm: true,
      });

    if (error) throw error;

    return data.user.id;
  }

  async completeRegistration(dto: any) {
    const existingProfile = await this.profileRepo.findOne({
      where: { id: dto.user_id },
    });

    if (existingProfile) {
      throw new BadRequestException('Profil za ovog korisnika vec postoji');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const profile = queryRunner.manager.create(Profiles, {
        id: dto.user_id,
        ime: dto.ime,
        prezime: dto.prezime,
        email: dto.email,
        type: dto.type,
      });

      const savedProfile = await queryRunner.manager.save(profile);

      if (['sminkerka', 'manikirka'].includes(dto.type)) {
        const zaposleni = queryRunner.manager.create(Zaposleni, {
          user_id: dto.user_id,
          radni_staz: dto.radni_staz,
        });

        await queryRunner.manager.save(zaposleni);

        if (dto.type === UserType.SMINKERKA) {
          const sminkerka = queryRunner.manager.create(Sminkerke, {
            user_id: dto.user_id,
            tip_tehnike: dto.tip_tehnike,
          });

          await queryRunner.manager.save(sminkerka);
        } else if (dto.type === UserType.MANIKIRKA) {
          const manikirka = queryRunner.manager.create(Manikirke, {
            user_id: dto.user_id,
            broj_sertifikata: dto.broj_sertifikata,
            tip_tretmana: dto.tip_tretmana,
          });
          await queryRunner.manager.save(manikirka);
        }
      }

      await queryRunner.commitTransaction();
      return { status: 'success', userId: savedProfile.id };
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException(
        `Greska pri transakciji:
        ${err.message}`,
      );
    } finally {
      await queryRunner.release();
    }
  }
}
