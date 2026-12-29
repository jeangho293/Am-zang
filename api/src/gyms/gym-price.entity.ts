import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Gym } from './gym.entity';

/** 일일권, 횟수권, 기간권, 대여, 기타 */
export const PRICE_KINDS = ['day', 'count', 'period', 'rental', 'other'] as const;
export type PriceKind = (typeof PRICE_KINDS)[number];

@Entity('gym_prices')
export class GymPrice {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Gym, (gym) => gym.prices, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'gym_id', foreignKeyConstraintName: 'fk_gym_prices_gym' })
  gym: Gym;

  @Column({ type: 'enum', enum: PRICE_KINDS })
  kind: PriceKind;

  @Column({ type: 'varchar', length: 50 })
  name: string;

  /** 원 단위 */
  @Column({ type: 'int' })
  amount: number;

  @Column({ type: 'varchar', length: 200, nullable: true })
  memo: string | null;

  @Column({ name: 'sort_order', type: 'int' })
  sortOrder: number;
}
