import { Profiles } from 'src/auth/entities/profile.entity';
import { Usluge } from 'src/usluge/entities/usluge.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('rezervacije')
export class Rezervacije {
  @PrimaryGeneratedColumn()
  id: number;

  @Column('uuid')
  klijent_id: string;

  @Column('uuid')
  zaposleni_id: string;

  @Column()
  usluga_id: number;

  @Column({ type: 'timestamp' })
  vreme_od: Date;

  @Column({ type: 'timestamp' })
  vreme_do: Date;

  @Column()
  status: string;

  @CreateDateColumn()
  created_at: Date;

  @ManyToOne(() => Profiles, (p) => p.klijentRezervacija, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'klijent_id' })
  klijent: Profiles;

  @ManyToOne(() => Profiles, (p) => p.radnikRezervacija, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'zaposleni_id' })
  radnik: Profiles;

  @ManyToOne(() => Usluge, (u) => u.rezervacija, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'usluga_id' })
  usluga: Usluge;
}
