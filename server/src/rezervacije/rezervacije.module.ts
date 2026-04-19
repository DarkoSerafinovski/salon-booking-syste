import { Module } from '@nestjs/common';
import { RezervacijaService } from './rezervacije.service';
import { RezervacijaController } from './rezervacije.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Profiles } from 'src/auth/entities/profile.entity';
import { Rezervacije } from './entities/rezervacije.entity';
import { Usluge } from 'src/usluge/entities/usluge.entity';
import { RadnoVreme } from 'src/radno-vreme/entities/radno-vreme.entity';
import { Zaposleni } from 'src/zaposleni/entities/zaposleni.entity';
import { UslugaIzmene } from 'src/usluge/entities/usluga-izmene.entity';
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
  controllers: [RezervacijaController],
  providers: [RezervacijaService],
  exports: [TypeOrmModule],
})
export class RezervacijaModule {}
