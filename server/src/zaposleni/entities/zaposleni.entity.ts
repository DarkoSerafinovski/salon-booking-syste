import { Profiles } from 'src/auth/entities/profile.entity';
import {
  Column,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryColumn,
} from 'typeorm';
import { Sminkerke } from './sminkerka.entity';
import { Manikirke } from './manikirka.entity';
import { UslugaZaposleni } from 'src/usluge/entities/usluga-zaposleni.entity';

@Entity('zaposleni')
export class Zaposleni {
  @PrimaryColumn('uuid')
  user_id: string;

  @Column()
  radni_staz: number;

  @OneToOne(() => Profiles, (p) => p.zaposleni, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  profile: Profiles;

  @OneToOne(() => Sminkerke, (s) => s.zaposleni, { cascade: true })
  sminkerke: Sminkerke;

  @OneToOne(() => Manikirke, (m) => m.zaposleni, { cascade: true })
  manikirke: Manikirke;

  @OneToMany(() => UslugaZaposleni, (uz) => uz.zaposleni, { cascade: true })
  obavljanje: UslugaZaposleni;
}
