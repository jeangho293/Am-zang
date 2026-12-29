import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Gym } from './gym.entity';
import { AdminGymsController, GymsController } from './gyms.controller';
import { GymsService } from './gyms.service';

@Module({
  imports: [TypeOrmModule.forFeature([Gym])],
  controllers: [GymsController, AdminGymsController],
  providers: [GymsService],
})
export class GymsModule {}
