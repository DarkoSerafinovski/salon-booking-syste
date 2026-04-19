import { PartialType } from '@nestjs/mapped-types';
import { CreateUslugaDto } from './create-usluga.dto';

export class UpdateUslugaDto extends PartialType(CreateUslugaDto) {}
