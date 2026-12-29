import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { GymGrade } from '../gyms/gym-grade.entity';
import { Visit } from './visit.entity';

@Entity('climbs')
export class Climb {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Visit, (visit) => visit.climbs, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'visit_id', foreignKeyConstraintName: 'fk_climbs_visit' })
  visit: Visit;

  @ManyToOne(() => GymGrade, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'grade_id', foreignKeyConstraintName: 'fk_climbs_grade' })
  grade: GymGrade;

  /** 암장이 색상표를 바꿔도 과거 기록이 달라지지 않도록 당시 값을 남깁니다. */
  @Column({ name: 'grade_name', type: 'varchar', length: 30 })
  gradeName: string;

  @Column({ name: 'grade_color', type: 'char', length: 7 })
  gradeColor: string;

  @Column({ type: 'boolean' })
  completed: boolean;

  @Column({ type: 'int', nullable: true })
  attempts: number | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  memo: string | null;
}
