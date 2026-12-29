import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { CurrentUser } from '../auth/auth.decorators';
import type { User } from '../users/user.entity';
import { CreateVisitDto } from './create-visit.dto';
import { VisitsService } from './visits.service';

/** 로그인한 본인의 기록만 다룹니다. */
@Controller('visits')
export class VisitsController {
  constructor(private readonly visits: VisitsService) {}

  @Get()
  list(@CurrentUser() user: User) {
    return this.visits.findMine(user.id);
  }

  @Get(':id')
  detail(@CurrentUser() user: User, @Param('id', ParseIntPipe) id: number) {
    return this.visits.findOneMine(user.id, id);
  }

  @Post()
  create(@CurrentUser() user: User, @Body() body: CreateVisitDto) {
    return this.visits.create(user.id, body);
  }
}
