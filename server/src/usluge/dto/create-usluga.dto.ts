import { IsString, IsNumber, IsNotEmpty, Min, IsEnum } from 'class-validator';

export enum UslugaKategorija {
  SMINKANJE = 'sminkanje',
  MANIKIR = 'manikir',
}

export class CreateUslugaDto {
  @IsString()
  @IsNotEmpty()
  naziv: string;

  @IsString()
  @IsNotEmpty()
  opis: string;

  @IsNumber()
  @Min(0)
  cena: number;

  @IsNumber()
  @Min(1)
  trajanje_usluge: number;

  @IsEnum(UslugaKategorija, {
    message: 'Kategorija mora biti ili "sminkanje" ili "manikir"',
  })
  @IsNotEmpty()
  kategorija: UslugaKategorija;
}
