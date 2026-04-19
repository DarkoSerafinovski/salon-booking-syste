import { Module } from '@nestjs/common';
import { ZaposleniController } from './zaposleni.controller';
import { ZaposleniService } from './zaposleni.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Profiles } from 'src/auth/entities/profile.entity';
import { UslugaZaposleni } from 'src/usluge/entities/usluga-zaposleni.entity';
import { Zaposleni } from './entities/zaposleni.entity';
import { Sminkerke } from './entities/sminkerka.entity';
import { Manikirke } from './entities/manikirka.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Profiles,
      UslugaZaposleni,
      Zaposleni,
      Sminkerke,
      Manikirke,
    ]),
  ],
  controllers: [ZaposleniController],
  providers: [ZaposleniService],
  exports: [TypeOrmModule],
})
export class ZaposleniModule {}
