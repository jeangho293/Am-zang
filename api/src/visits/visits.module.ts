import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GymGrade } from '../gyms/gym-grade.entity';
import { Visit } from './visit.entity';
import { VisitsController } from './visits.controller';
import { VisitsService } from './visits.service';

@Module({
  imports: [TypeOrmModule.forFeature([Visit, GymGrade])],
  controllers: [VisitsController],
  providers: [VisitsService],
})
export class VisitsModule {}
