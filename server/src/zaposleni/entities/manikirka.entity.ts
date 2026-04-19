import { Column, Entity, JoinColumn, OneToOne, PrimaryColumn } from 'typeorm';
import { Zaposleni } from './zaposleni.entity';

@Entity('manikirke')
export class Manikirke {
  @PrimaryColumn('uuid')
  user_id: string;

  @Column()
  broj_sertifikata: string;

  @Column()
  tip_tretmana: string;

  @OneToOne(() => Zaposleni, (z) => z.manikirke, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  zaposleni: Zaposleni;
}
