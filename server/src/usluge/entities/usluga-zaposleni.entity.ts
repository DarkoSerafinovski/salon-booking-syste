import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Usluge } from './usluge.entity';
import { Zaposleni } from 'src/zaposleni/entities/zaposleni.entity';

@Entity('usluga_zaposleni')
export class UslugaZaposleni {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  usluga_id: number;

  @Column('uuid')
  radnica_id: string;

  @ManyToOne(() => Usluge, (u) => u.obavljanje, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'usluga_id' })
  usluga: Usluge;

  @ManyToOne(() => Zaposleni, (z) => z.obavljanje, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'radnica_id' })
  zaposleni: Zaposleni;
}
