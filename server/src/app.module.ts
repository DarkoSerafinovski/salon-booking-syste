import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SupabaseModule } from './supabase/supabase.module';
import { AuthModule } from './auth/auth.module';
import { UslugeModule } from './usluge/usluge.module';
import { ZaposleniModule } from './zaposleni/zaposleni.module';
import { RadnoVremeModule } from './radno-vreme/radno-vreme.module';
import { RezervacijaModule } from './rezervacije/rezervacije.module';

@Module({
  imports: [
    // 1. Inicijalizacija konfiguracije
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    // 2. ASINHRONA inicijalizacija baze (Sigurniji način)
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST'),
        port: configService.get<number>('DB_PORT', 5432),
        username: configService.get<string>('DB_USERNAME'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_NAME'),
        autoLoadEntities: true,
        synchronize: false, // Pametno što je false za bazu koja već ima podatke
        extra: {
          family: 4,
        },
        ssl: {
          rejectUnauthorized: false,
        },
      }),
    }),

    SupabaseModule,
    AuthModule,
    UslugeModule,
    ZaposleniModule,
    RadnoVremeModule,
    RezervacijaModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
