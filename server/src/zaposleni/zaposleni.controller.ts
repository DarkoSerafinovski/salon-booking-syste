import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ZaposleniService } from './zaposleni.service';
import { SupabaseGuard } from 'src/common/guards/supabase-auth.guard';
import { ZaposleniFilterDto } from './dto/zaposleni-filter.dto';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';

@Controller('zaposleni')
@UseGuards(SupabaseGuard)
export class ZaposleniController {
  constructor(private readonly zaposleniService: ZaposleniService) {}

  @Get()
  @UseGuards(RolesGuard)
  @Roles('vlasnica')
  async getSviZaposleni(@Query() filters: ZaposleniFilterDto) {
    return this.zaposleniService.getAllZaposleni(filters);
  }

  @Get('moje-usluge')
  @UseGuards(RolesGuard)
  @Roles('sminkerka', 'manikirka')
  async mojeUsluge(@CurrentUser('id') userId: string) {
    return this.zaposleniService.getUslugeZaposlenog(userId);
  }

  @Get(':id/usluge')
  @UseGuards(RolesGuard)
  @Roles('vlasnica')
  async getUslugeZaposlenog(@Param('id') id: string) {
    return this.zaposleniService.getUslugeZaposlenog(id);
  }

  @Post('sync-usluge')
  @UseGuards(RolesGuard)
  @Roles('vlasnica')
  async syncUsluge(@Body() body: { user_id: string; usluge: number[] }) {
    return this.zaposleniService.syncUsluge(body.user_id, body.usluge);
  }
}
