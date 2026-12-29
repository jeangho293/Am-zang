import 'reflect-metadata';
import { readFileSync } from 'node:fs';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { GymInputDto } from './gyms/gym-input.dto';
import { GymsService } from './gyms/gyms.service';

/** 처음 넣을 암장을 등록합니다. 여러 번 실행해도 같은 이름은 다시 넣지 않습니다. */
async function seed(): Promise<void> {
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error'] });
  try {
    const gyms = app.get(GymsService);
    const existing = new Set((await gyms.findAllForAdmin()).map(({ name }) => name));
    // 화면에서 등록할 때와 같은 규칙으로 검사합니다. _로 시작하는 참고 항목은 버립니다.
    const pipe = new ValidationPipe({ whitelist: true, transform: true });
    const rows = JSON.parse(readFileSync('seed/seoul-gyms.json', 'utf8')) as unknown[];
    for (const row of rows) {
      const gym: GymInputDto = await pipe.transform(row, {
        type: 'body',
        metatype: GymInputDto,
      });
      if (existing.has(gym.name)) {
        console.log(`건너뜀: ${gym.name}`);
      } else {
        await gyms.create(gym);
        console.log(`등록: ${gym.name}`);
      }
    }
  } finally {
    await app.close();
  }
}

void seed();
