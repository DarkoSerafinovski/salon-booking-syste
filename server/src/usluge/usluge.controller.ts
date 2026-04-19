import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { UslugeService } from './usluge.service';
import { SupabaseGuard } from 'src/common/guards/supabase-auth.guard';
import { CreateUslugaDto } from './dto/create-usluga.dto';
import { UslugaFilterDto } from './dto/usluga-filter.dto';
import { UpdateUslugaDto } from './dto/update-usluga.dto';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import type { UserProfile } from 'src/common/guards/supabase-auth.guard';

@Controller('usluge')
export class UslugaController {
  constructor(private readonly uslugeService: UslugeService) {}

  @Post()
  @UseGuards(SupabaseGuard, RolesGuard)
  @Roles('vlasnica')
  async createUsluga(@Body() dto: CreateUslugaDto) {
    return this.uslugeService.createUsluga(dto);
  }

  @Get()
  async index(@Query() filters: UslugaFilterDto) {
    return this.uslugeService.getAllUsluge(filters);
  }

  @Get('izmene')
  @UseGuards(SupabaseGuard, RolesGuard)
  @Roles('vlasnica')
  async indexIzmene() {
    return this.uslugeService.getSveIzmeneNaCekanju();
  }

  @Put(':id')
  @UseGuards(SupabaseGuard, RolesGuard)
  @Roles('vlasnica', 'sminkerka', 'manikirka')
  async izmeniUsluga(
    @Param('id') id: number,
    @Body() dto: UpdateUslugaDto,
    @CurrentUser() user: UserProfile,
  ) {
    return this.uslugeService.procesuirajIzmenu(id, dto, user);
  }

  @Post('izmene/:id/odobri')
  @UseGuards(SupabaseGuard, RolesGuard)
  @Roles('vlasnica')
  async odobriMolbu(@Param('id') id: number) {
    return this.uslugeService.odobriIzmenu(id);
  }

  @Post('izmene/:id/odbij')
  @UseGuards(SupabaseGuard, RolesGuard)
  @Roles('vlasnica')
  async odbijMolbu(@Param('id') id: number) {
    return this.uslugeService.odbijIzmenu(id);
  }
}
