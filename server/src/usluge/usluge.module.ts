import { Module } from '@nestjs/common';
import { UslugaController } from './usluge.controller';
import { UslugeService } from './usluge.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UslugaIzmene } from './entities/usluga-izmene.entity';
import { UslugaZaposleni } from './entities/usluga-zaposleni.entity';
import { Usluge } from './entities/usluge.entity';

@Module({
  imports: [TypeOrmModule.forFeature([UslugaIzmene, UslugaZaposleni, Usluge])],
  controllers: [UslugaController],
  providers: [UslugeService],
  exports: [TypeOrmModule],
})
export class UslugeModule {}
