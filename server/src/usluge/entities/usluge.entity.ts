import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { UslugaIzmene } from './usluga-izmene.entity';
import { IUslugaPodaci } from 'src/common/interfaces/usluga.interface';
import { UslugaZaposleni } from './usluga-zaposleni.entity';
import { Rezervacije } from 'src/rezervacije/entities/rezervacije.entity';

@Entity('usluge')
export class Usluge implements IUslugaPodaci {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  naziv: string;

  @Column()
  opis: string;

  @Column()
  kategorija: string;

  @Column()
  trajanje_usluge: number;

  @Column('decimal')
  cena: number;

  @CreateDateColumn()
  created_at: Date;

  @OneToMany(() => UslugaIzmene, (ui) => ui.usluga, { cascade: true })
  izmene: UslugaIzmene;

  @OneToMany(() => UslugaZaposleni, (uz) => uz.usluga, { cascade: true })
  obavljanje: UslugaZaposleni;

  @OneToMany(() => Rezervacije, (r) => r.usluga, { cascade: true })
  rezervacija: Rezervacije;
}
