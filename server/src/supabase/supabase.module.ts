import { Global, Module } from '@nestjs/common';
import { SupabaseService } from './supabase.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Profiles } from 'src/auth/entities/profile.entity';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([Profiles])],
  providers: [SupabaseService],
  exports: [SupabaseService, TypeOrmModule],
})
export class SupabaseModule {}
