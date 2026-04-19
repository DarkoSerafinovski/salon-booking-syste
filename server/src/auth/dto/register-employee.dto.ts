import { IsNumber, IsNotEmpty, IsString, IsOptional } from 'class-validator';
import { SignUpDto } from './sign-up.dto';

export class RegisterRadnicaDto extends SignUpDto {
  @IsNumber()
  @IsNotEmpty({ message: 'Radni staz je obavezan' })
  radni_staz: number;

  @IsString()
  @IsOptional()
  broj_sertifikata?: string;

  @IsString()
  @IsOptional()
  tip_tretmana?: string;

  @IsString()
  @IsOptional()
  tip_tehnike?: string;
}
