import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { RezervacijaService } from './rezervacije.service';
import { SupabaseGuard } from 'src/common/guards/supabase-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { CreateRezervacijaDto } from './dto/create-rezervacija.dto';

@Controller('rezervacije')
@UseGuards(SupabaseGuard)
export class RezervacijaController {
  constructor(private readonly service: RezervacijaService) {}

  @Get('slobodni-termini')
  @UseGuards(RolesGuard)
  @Roles('klijent')
  async getTermini(
    @Query('usluga_id') uslugaId: string,
    @Query('datum') datum: string,
  ) {
    return this.service.generisiSlobodneTermine(Number(uslugaId), datum);
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles('klijent')
  async rezervisi(
    @Body() dto: CreateRezervacijaDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.service.zakazi(dto, userId);
  }

  @Get('moje')
  @UseGuards(RolesGuard)
  @Roles('klijent')
  async mojeRezervacije(@CurrentUser('id') userId: string) {
    return this.service.getRezervacijeKlijenta(userId);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles('klijent')
  async destroy(@Param('id') id: number, @CurrentUser('id') userId: string) {
    return this.service.otkaziRezervaciju(id, userId);
  }

  @Get('dnevni-raspored')
  @UseGuards(RolesGuard)
  @Roles('sminkerka', 'manikirka')
  async dnevniRaspored(
    @Query('datum') datum: string,
    @CurrentUser('id') userId: string,
  ) {
    const targetDate = datum || new Date().toISOString().split('T')[0];

    return this.service.getDnevniRasporedRadnika(userId, targetDate);
  }
}
