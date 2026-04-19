import { IsOptional, IsString, IsNumber, IsIn, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class ZaposleniFilterDto {
  @IsOptional() @IsString() ime?: string;
  @IsOptional() @IsString() prezime?: string;
  @IsOptional() @IsString() email?: string;
  @IsOptional() @IsIn(['sminkerka', 'manikirka', '']) type?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  radni_staz?: number;

  @IsOptional() @IsString() sort_by?: string = 'prezime';
  @IsOptional() @IsIn(['asc', 'desc']) order?: 'asc' | 'desc' = 'asc';

  @IsOptional() @Type(() => Number) @IsNumber() @Min(1) page?: number = 1;
  @IsOptional() @Type(() => Number) @IsNumber() per_page?: number = 10;
}
