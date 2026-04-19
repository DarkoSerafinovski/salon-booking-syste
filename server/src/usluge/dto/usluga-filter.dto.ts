import { IsOptional, IsString, IsNumber, IsIn, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class UslugaFilterDto {
  @IsOptional() @IsString() naziv?: string;
  @IsOptional() @IsString() kategorija?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  max_cena?: number;

  @IsOptional() @IsString() sort_by?: string = 'naziv';
  @IsOptional() @IsIn(['asc', 'desc']) order?: 'asc' | 'desc' = 'asc';

  @IsOptional() @Type(() => Number) @IsNumber() @Min(1) page?: number = 1;
}
