import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { GymGrade } from './gym-grade.entity';
import { GymHours } from './gym-hours.entity';
import { GymPrice } from './gym-price.entity';

export const PARKING_TYPES = ['free', 'paid', 'none', 'unknown'] as const;
export type ParkingType = (typeof PARKING_TYPES)[number];

export const GYM_STATUSES = ['open', 'suspended', 'closed'] as const;
export type GymStatus = (typeof GYM_STATUSES)[number];

/** 확인 필요로 표시할 수 있는 항목 */
export const CHECK_ITEMS = ['phone', 'hours', 'prices', 'parking', 'grades'] as const;
export type CheckItem = (typeof CHECK_ITEMS)[number];

@Entity('gyms')
export class Gym {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 30 })
  region: string;

  @Column({ type: 'varchar', length: 255 })
  address: string;

  @Column({ type: 'varchar', length: 30, nullable: true })
  phone: string | null;

  @Column({ name: 'map_url', type: 'varchar', length: 500, nullable: true })
  mapUrl: string | null;

  @Column({ name: 'website_url', type: 'varchar', length: 500, nullable: true })
  websiteUrl: string | null;

  @Column({ name: 'parking_type', type: 'enum', enum: PARKING_TYPES, default: 'unknown' })
  parkingType: ParkingType;

  @Column({ name: 'parking_memo', type: 'varchar', length: 500, nullable: true })
  parkingMemo: string | null;

  /** 공휴일 등 요일로 나타낼 수 없는 휴무 안내 */
  @Column({ name: 'closure_note', type: 'varchar', length: 500, nullable: true })
  closureNote: string | null;

  /** 폐업해도 지우지 않고 상태만 바꿔 과거 기록을 지킵니다. */
  @Column({ type: 'enum', enum: GYM_STATUSES, default: 'open' })
  status: GymStatus;

  /** 정보를 마지막으로 확인한 날짜. needsCheck에 있는 항목은 확인하지 못한 것입니다. */
  @Column({ name: 'verified_on', type: 'date' })
  verifiedOn: string;

  /** 확실하지 않아 화면에 "확인 필요"로 보여 줄 항목 */
  @Column({ name: 'needs_check', type: 'json' })
  needsCheck: CheckItem[];

  @OneToMany(() => GymHours, (hours) => hours.gym)
  hours: GymHours[];

  @OneToMany(() => GymPrice, (price) => price.gym)
  prices: GymPrice[];

  @OneToMany(() => GymGrade, (grade) => grade.gym)
  grades: GymGrade[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
