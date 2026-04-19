import { RadnoVreme } from 'src/radno-vreme/entities/radno-vreme.entity';
import { Rezervacije } from 'src/rezervacije/entities/rezervacije.entity';
import { UslugaIzmene } from 'src/usluge/entities/usluga-izmene.entity';
import { Zaposleni } from 'src/zaposleni/entities/zaposleni.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  OneToOne,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('profiles')
export class Profiles {
  @PrimaryColumn('uuid')
  id: string;

  @Column()
  ime: string;

  @Column()
  prezime: string;

  @Column({ unique: true })
  email: string;

  @Column()
  type: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @OneToOne(() => Zaposleni, (z) => z.profile, { cascade: true })
  zaposleni: Zaposleni;

  @OneToMany(() => UslugaIzmene, (ui) => ui.profile, { cascade: true })
  izmene: UslugaIzmene;

  @OneToMany(() => RadnoVreme, (r) => r.profil, { cascade: true })
  radnoVreme: RadnoVreme;

  @OneToMany(() => Rezervacije, (rz) => rz.klijent, { cascade: true })
  klijentRezervacija: Rezervacije;

  @OneToMany(() => Rezervacije, (rzz) => rzz.radnik, { cascade: true })
  radnikRezervacija: Rezervacije;
}
