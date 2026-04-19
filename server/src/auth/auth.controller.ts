import { Controller, Post, Body, UseGuards, Get } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SupabaseGuard } from 'src/common/guards/supabase-auth.guard';
import type { UserProfile } from 'src/common/guards/supabase-auth.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { RegisterKlijentDto } from './dto/register-client.dto';
import { RegisterRadnicaDto } from './dto/register-employee.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';

import { CreateEmployeeDto } from './dto/create-employee.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('create-employee')
  @UseGuards(SupabaseGuard, RolesGuard)
  @Roles('vlasnica')
  async createEmployee(@Body() dto: CreateEmployeeDto) {
    return this.authService.registerEmployee(dto);
  }

  @Post('register-client')
  async registerClient(@Body() dto: RegisterKlijentDto) {
    return this.authService.completeRegistration(dto);
  }

  @Post('register-employee')
  @UseGuards(SupabaseGuard, RolesGuard)
  @Roles('vlasnica')
  async registerEmployee(@Body() dto: RegisterRadnicaDto) {
    return this.authService.completeRegistration(dto);
  }

  @Get('me')
  @UseGuards(SupabaseGuard)
  getMe(@CurrentUser() user: UserProfile) {
    return user;
  }
}
