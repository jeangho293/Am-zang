import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type EntityManager, Not, Repository } from 'typeorm';
import { GymGrade } from './gym-grade.entity';
import { GymHours } from './gym-hours.entity';
import type { GymInputDto } from './gym-input.dto';
import { GymPrice } from './gym-price.entity';
import { Gym } from './gym.entity';

@Injectable()
export class GymsService {
  constructor(@InjectRepository(Gym) private readonly gyms: Repository<Gym>) {}

  /** 5~10곳 규모라 한 번에 모두 보내고, 검색과 지역 필터는 화면에서 합니다. */
  findListed(): Promise<Gym[]> {
    return this.gyms.find({
      where: { status: Not('closed') },
      relations: { hours: true },
      order: { name: 'ASC', id: 'ASC' },
    });
  }

  /** 확인한 지 오래된 암장이 먼저 나옵니다. */
  findAllForAdmin(): Promise<Gym[]> {
    return this.gyms.find({ order: { verifiedOn: 'ASC', id: 'ASC' } });
  }

  async findOne(id: number): Promise<Gym> {
    const gym = await this.gyms.findOne({
      where: { id },
      relations: { hours: true, prices: true, grades: true },
      // 한 번에 합쳐 읽으면 영업시간 × 가격 × 난이도만큼 줄이 늘어납니다.
      // 따로 읽을 때는 order로 딸린 줄을 정렬할 수 없어 아래에서 정렬합니다.
      relationLoadStrategy: 'query',
    });
    if (!gym) throw new NotFoundException('암장을 찾을 수 없습니다.');
    gym.hours.sort((a, b) => a.weekday - b.weekday);
    gym.prices.sort((a, b) => a.sortOrder - b.sortOrder);
    gym.grades.sort((a, b) => a.sortOrder - b.sortOrder);
    return gym;
  }

  async create(input: GymInputDto): Promise<Gym> {
    const id = await this.gyms.manager.transaction(async (manager) => {
      const { hours, prices, grades, ...fields } = input;
      const gym = await manager.save(Gym, manager.create(Gym, fields));
      await this.writeDetails(manager, gym.id, { hours, prices, grades });
      return gym.id;
    });
    return this.findOne(id);
  }

  /** 보낸 내용으로 통째로 바꿉니다. */
  async update(id: number, input: GymInputDto): Promise<Gym> {
    await this.gyms.manager.transaction(async (manager) => {
      const { hours, prices, grades, ...fields } = input;
      // 동시에 두 번 저장해도 섞이지 않도록 암장 줄을 잠급니다.
      const gym = await manager.findOne(Gym, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!gym) throw new NotFoundException('암장을 찾을 수 없습니다.');
      await manager.save(Gym, {
        ...gym,
        ...fields,
        // 보내지 않은 선택 항목은 이전 값을 남기지 않고 비웁니다.
        phone: fields.phone ?? null,
        mapUrl: fields.mapUrl ?? null,
        websiteUrl: fields.websiteUrl ?? null,
        parkingMemo: fields.parkingMemo ?? null,
        closureNote: fields.closureNote ?? null,
        status: fields.status ?? gym.status,
      });
      await manager.delete(GymHours, { gym: { id } });
      await manager.delete(GymPrice, { gym: { id } });
      await this.writeDetails(manager, id, { hours, prices, grades });
    });
    return this.findOne(id);
  }

  private async writeDetails(
    manager: EntityManager,
    gymId: number,
    { hours, prices, grades }: Pick<GymInputDto, 'hours' | 'prices' | 'grades'>,
  ): Promise<void> {
    if (hours.some((day) => !day.closed && day.opensAt === day.closesAt)) {
      throw new BadRequestException('여는 시각과 닫는 시각이 같습니다.');
    }
    const gym = { id: gymId };
    await manager.insert(
      GymHours,
      hours.map((day) => ({
        ...day,
        ...(day.closed && { opensAt: null, closesAt: null }),
        gym,
      })),
    );
    await manager.insert(
      GymPrice,
      prices.map((price, sortOrder) => ({ ...price, gym, sortOrder })),
    );

    const existing = new Set((await manager.findBy(GymGrade, { gym })).map(({ id }) => id));
    const kept = grades.flatMap(({ id }) => id ?? []);
    if (new Set(kept).size !== kept.length || kept.some((id) => !existing.has(id))) {
      throw new BadRequestException('이 암장의 난이도가 아닙니다.');
    }
    // 뺀 난이도는 과거 기록이 가리킬 수 있어 지우지 않고 끕니다.
    await manager.update(GymGrade, { gym }, { active: false });
    await manager.save(
      GymGrade,
      grades.map(({ vMin = null, vMax = null, ...grade }, sortOrder) => ({
        ...grade,
        vMin,
        vMax,
        gym,
        sortOrder,
        active: true,
      })),
    );
  }
}
