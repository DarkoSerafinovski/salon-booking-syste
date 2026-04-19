import type { IUslugaPodaci } from 'src/common/interfaces/usluga.interface';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Usluge } from './usluge.entity';
import { Profiles } from 'src/auth/entities/profile.entity';

@Entity('usluga_izmene')
export class UslugaIzmene {
  @PrimaryGeneratedColumn()
  id: number;

  @Column('uuid')
  user_id: string;

  @Column()
  usluga_id: number;

  @Column({
    type: 'jsonb',
    nullable: false,
  })
  novi_podaci: IUslugaPodaci;

  @Column()
  status: string;

  @CreateDateColumn()
  created_at: Date;

  @ManyToOne(() => Usluge, (u) => u.izmene, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'usluga_id' })
  usluga: Usluge;

  @ManyToOne(() => Profiles, (p) => p.izmene, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  profile: Profiles;
}
