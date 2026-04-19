import { IsNumber, IsString } from 'class-validator';

export class CreateRezervacijaDto {
  @IsNumber()
  usluga_id: number;

  @IsString()
  datum: string;

  @IsString()
  vreme: string;
}
