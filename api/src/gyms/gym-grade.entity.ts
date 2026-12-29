import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Gym } from './gym.entity';

/** 암장마다 따로 두는 난이도 색상표. 순서가 작을수록 쉽습니다. */
@Entity('gym_grades')
export class GymGrade {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Gym, (gym) => gym.grades, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'gym_id', foreignKeyConstraintName: 'fk_gym_grades_gym' })
  gym: Gym;

  @Column({ type: 'varchar', length: 30 })
  name: string;

  /** #rrggbb */
  @Column({ type: 'char', length: 7 })
  color: string;

  @Column({ name: 'sort_order', type: 'int' })
  sortOrder: number;

  /** VB, V0-, V0, V0+, V1처럼 적습니다. */
  @Column({ name: 'v_min', type: 'varchar', length: 4, nullable: true })
  vMin: string | null;

  @Column({ name: 'v_max', type: 'varchar', length: 4, nullable: true })
  vMax: string | null;

  /** 암장이 색을 바꾸면 지우지 않고 끕니다. */
  @Column({ type: 'boolean', default: true })
  active: boolean;
}
