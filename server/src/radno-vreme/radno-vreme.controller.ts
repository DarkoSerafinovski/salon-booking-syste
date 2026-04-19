import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { RadnoVremeService } from './radno-vreme.service';
import { SupabaseGuard } from 'src/common/guards/supabase-auth.guard';
import { SacuvajRasporedDto } from './dto/sacuvaj-raspored.dto';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';

@Controller('radno-vreme')
@UseGuards(SupabaseGuard)
export class RadnoVremeController {
  constructor(private readonly service: RadnoVremeService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('vlasnica')
  async sacuvajRaspored(@Body() dto: SacuvajRasporedDto) {
    return this.service.sacuvajRaspored(dto);
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles('vlasnica')
  async getNedeljniRaspored() {
    return this.service.getNedeljniRaspored();
  }

  @Get('moj-raspored')
  @UseGuards(RolesGuard)
  @Roles('sminkerka', 'manikirka')
  async mojRaspored(@CurrentUser('id') userId: string) {
    return this.service.getRasporedZaZaposlenog(userId);
  }

  @Get('zaposleni/:id')
  @UseGuards(RolesGuard)
  @Roles('vlasnica')
  async getRasporedZaposlenog(@Param('id') id: string) {
    return this.service.getRasporedZaZaposlenog(id);
  }
}
