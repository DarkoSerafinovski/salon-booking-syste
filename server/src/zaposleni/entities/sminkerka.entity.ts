import { Column, Entity, JoinColumn, OneToOne, PrimaryColumn } from 'typeorm';
import { Zaposleni } from './zaposleni.entity';

@Entity('sminkerke')
export class Sminkerke {
  @PrimaryColumn('uuid')
  user_id: string;

  @Column()
  tip_tehnike: string;

  @OneToOne(() => Zaposleni, (z) => z.sminkerke, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  zaposleni: Zaposleni;
}
