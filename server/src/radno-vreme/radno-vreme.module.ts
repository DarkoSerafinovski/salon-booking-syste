import { Module } from '@nestjs/common';
import { RadnoVremeService } from './radno-vreme.service';
import { RadnoVremeController } from './radno-vreme.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RadnoVreme } from './entities/radno-vreme.entity';

@Module({
  imports: [TypeOrmModule.forFeature([RadnoVreme])],
  controllers: [RadnoVremeController],
  providers: [RadnoVremeService],
  exports: [TypeOrmModule],
})
export class RadnoVremeModule {}
