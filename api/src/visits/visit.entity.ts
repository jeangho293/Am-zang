import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Gym } from '../gyms/gym.entity';
import { User } from '../users/user.entity';
import { Climb } from './climb.entity';

@Entity('visits')
@Index('ix_visits_user_visited_on', ['user', 'visitedOn'])
export class Visit {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id', foreignKeyConstraintName: 'fk_visits_user' })
  user: User;

  /** 기록이 있는 암장은 지울 수 없습니다. */
  @ManyToOne(() => Gym, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'gym_id', foreignKeyConstraintName: 'fk_visits_gym' })
  gym: Gym;

  @Column({ name: 'visited_on', type: 'date' })
  visitedOn: string;

  @Column({ type: 'varchar', length: 1000, nullable: true })
  memo: string | null;

  @OneToMany(() => Climb, (climb) => climb.visit, { cascade: ['insert'] })
  climbs: Climb[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
