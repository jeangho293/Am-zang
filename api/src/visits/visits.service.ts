import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type FindManyOptions, In, Repository } from 'typeorm';
import { GymGrade } from '../gyms/gym-grade.entity';
import type { CreateVisitDto } from './create-visit.dto';
import { Visit } from './visit.entity';

const shape = {
  select: { id: true, visitedOn: true, memo: true, gym: { id: true, name: true } },
  relations: { gym: true, climbs: true },
  order: { visitedOn: 'DESC', id: 'DESC', climbs: { id: 'ASC' } },
} satisfies FindManyOptions<Visit>;

@Injectable()
export class VisitsService {
  constructor(
    @InjectRepository(Visit) private readonly visits: Repository<Visit>,
    @InjectRepository(GymGrade) private readonly grades: Repository<GymGrade>,
  ) {}

  findMine(userId: number): Promise<Visit[]> {
    return this.visits.find({ ...shape, where: { user: { id: userId } } });
  }

  /** 다른 사람의 기록은 있는지조차 알리지 않고 없는 것으로 답합니다. */
  async findOneMine(userId: number, id: number): Promise<Visit> {
    const visit = await this.visits.findOne({ ...shape, where: { id, user: { id: userId } } });
    if (!visit) throw new NotFoundException('기록을 찾을 수 없습니다.');
    return visit;
  }

  async create(userId: number, { gymId, climbs, ...visit }: CreateVisitDto): Promise<Visit> {
    const grades = await this.grades.findBy({
      id: In(climbs.map(({ gradeId }) => gradeId)),
      gym: { id: gymId },
      active: true,
    });
    const byId = new Map(grades.map((grade) => [grade.id, grade]));

    const saved = await this.visits.save(
      this.visits.create({
        ...visit,
        user: { id: userId },
        gym: { id: gymId },
        climbs: climbs.map(({ gradeId, ...climb }) => {
          const grade = byId.get(gradeId);
          if (!grade) throw new BadRequestException('이 암장에서 쓰지 않는 난이도입니다.');
          return { ...climb, grade, gradeName: grade.name, gradeColor: grade.color };
        }),
      }),
    );
    return this.findOneMine(userId, saved.id);
  }
}
