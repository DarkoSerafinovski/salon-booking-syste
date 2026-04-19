import { IsEmail, IsNotEmpty, IsString, IsUUID } from 'class-validator';

export enum UserType {
  VLASNICA = 'vlasnica',
  KLIJENT = 'klijent',
  SMINKERKA = 'sminkerka',
  MANIKIRKA = 'manikirka',
}

export class SignUpDto {
  @IsUUID('4', { message: 'ID korisnika mora biti validan UUID' })
  @IsNotEmpty()
  user_id: string;

  @IsEmail({}, { message: 'Email adresa nije validna' })
  email: string;

  @IsNotEmpty()
  type:
    | UserType.SMINKERKA
    | UserType.MANIKIRKA
    | UserType.KLIJENT
    | UserType.VLASNICA;

  @IsString()
  @IsNotEmpty({ message: 'Ime je obavezno' })
  ime: string;

  @IsString()
  @IsNotEmpty({ message: 'Prezime je obavezno' })
  prezime: string;
}
