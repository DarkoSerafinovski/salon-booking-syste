import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Profiles } from './entities/profile.entity';
import { Zaposleni } from 'src/zaposleni/entities/zaposleni.entity';
import { UslugaIzmene } from 'src/usluge/entities/usluga-izmene.entity';
import { RadnoVreme } from 'src/radno-vreme/entities/radno-vreme.entity';
import { Rezervacije } from 'src/rezervacije/entities/rezervacije.entity';
import { Usluge } from 'src/usluge/entities/usluge.entity';
import { Sminkerke } from 'src/zaposleni/entities/sminkerka.entity';
import { Manikirke } from 'src/zaposleni/entities/manikirka.entity';
import { UslugaZaposleni } from 'src/usluge/entities/usluga-zaposleni.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Profiles,
      Zaposleni,
      UslugaIzmene,
      RadnoVreme,
      Rezervacije,
      Usluge,
      Sminkerke,
      Manikirke,
      UslugaZaposleni,
    ]),
  ],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [TypeOrmModule],
})
export class AuthModule {}
