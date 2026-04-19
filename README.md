# Salon Booking System

Full-stack web aplikacija za zakazivanje termina u salonu lepote.

## Tehnologije

- React (frontend)
- NestJS (backend)
- Supabase (auth + baza)
- TypeORM

## Funkcionalnosti

- Registracija i login korisnika (Supabase Auth)
- Različite uloge (klijent / vlasnica / sminkerka / manikirka)
- Vlasnik može da kreira zaposlene
- Dodela usluga zaposlenima
- Zakazivanje termina
- Automatska provera dostupnosti termina
- Sprečavanje preklapanja rezervacija
- Algoritam za pronalazak slobodnog radnika

## Ključna logika

- Sistem povezuje usluge i zaposlene (many-to-many relacija)
- Svaka rezervacija proverava:
  - radno vreme zaposlenog
  - dostupnost u datom terminu
  - postojeće rezervacije (overlap detection)
- Automatski se dodeljuje prvi slobodan radnik

## Struktura projekta

- client/ -> React frontend
- server/ -> NestJS backend

## Pokretanje projekta

### Backend

```bash
cd server
npm install
npm run start:dev
```

### Frontend

```bash
cd client
npm install
npm start
```
