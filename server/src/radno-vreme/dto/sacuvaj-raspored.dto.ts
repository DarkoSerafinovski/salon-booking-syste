import {
  IsArray,
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

class DanRasporedaDto {
  @IsNumber()
  dan_u_nedelji: number;

  @IsOptional()
  @IsString()
  vreme_od: string | null;

  @IsOptional()
  @IsString()
  vreme_do: string | null;

  @IsBoolean()
  radi: boolean;
}

export class SacuvajRasporedDto {
  @IsUUID()
  user_id: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DanRasporedaDto)
  raspored: DanRasporedaDto[];
}
