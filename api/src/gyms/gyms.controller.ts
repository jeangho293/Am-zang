import { Body, Controller, Get, Param, ParseIntPipe, Post, Put } from '@nestjs/common';
import { Public, Roles } from '../auth/auth.decorators';
import { GymInputDto } from './gym-input.dto';
import { GymsService } from './gyms.service';

@Public()
@Controller('gyms')
export class GymsController {
  constructor(private readonly gyms: GymsService) {}

  @Get()
  list() {
    return this.gyms.findListed();
  }

  @Get(':id')
  detail(@Param('id', ParseIntPipe) id: number) {
    return this.gyms.findOne(id);
  }
}

@Roles('admin')
@Controller('admin/gyms')
export class AdminGymsController {
  constructor(private readonly gyms: GymsService) {}

  @Get()
  list() {
    return this.gyms.findAllForAdmin();
  }

  @Post()
  create(@Body() body: GymInputDto) {
    return this.gyms.create(body);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() body: GymInputDto) {
    return this.gyms.update(id, body);
  }
}
