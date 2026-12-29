import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Gym } from './gym.entity';

// MySQL은 시각을 초까지 돌려주지만 화면과 API는 HH:MM만 씁니다.
const minutes = {
  to: (value: string | null) => value,
  from: (value: string | null) => value?.slice(0, 5) ?? null,
};

@Entity('gym_hours')
@Index('uq_gym_hours_gym_weekday', ['gym', 'weekday'], { unique: true })
export class GymHours {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Gym, (gym) => gym.hours, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'gym_id', foreignKeyConstraintName: 'fk_gym_hours_gym' })
  gym: Gym;

  /** 0은 일요일, 6은 토요일. 모르는 요일은 줄을 만들지 않습니다. */
  @Column({ type: 'tinyint' })
  weekday: number;

  @Column({ type: 'boolean', default: false })
  closed: boolean;

  /** 닫는 시각이 여는 시각보다 이르면 다음 날 닫는다는 뜻입니다. */
  @Column({ name: 'opens_at', type: 'time', nullable: true, transformer: minutes })
  opensAt: string | null;

  @Column({ name: 'closes_at', type: 'time', nullable: true, transformer: minutes })
  closesAt: string | null;
}
