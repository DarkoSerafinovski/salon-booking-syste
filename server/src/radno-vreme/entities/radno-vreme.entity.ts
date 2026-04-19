import { Profiles } from 'src/auth/entities/profile.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('radno_vreme')
export class RadnoVreme {
  @PrimaryGeneratedColumn()
  id: number;

  @Column('uuid')
  user_id: string;

  @Column()
  dan_u_nedelji: number;

  @Column({ type: 'time', nullable: true })
  vreme_od: string;

  @Column({ type: 'time', nullable: true })
  vreme_do: string;

  @Column()
  radi: boolean;

  @ManyToOne(() => Profiles, (p) => p.radnoVreme, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  profil: Profiles;
}
