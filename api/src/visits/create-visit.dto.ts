import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsInt,
  IsOptional,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { IsPastOrToday } from '../common/calendar-date';
import { OptionalText } from '../common/text';

export class ClimbDto {
  @IsInt()
  @Min(1)
  gradeId: number;

  @IsBoolean()
  completed: boolean;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(999)
  attempts?: number | null;

  @OptionalText(500)
  memo?: string | null;
}

export class CreateVisitDto {
  @IsInt()
  @Min(1)
  gymId: number;

  @IsPastOrToday()
  visitedOn: string;

  @OptionalText(1000)
  memo?: string | null;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(200)
  @ValidateNested({ each: true })
  @Type(() => ClimbDto)
  climbs: ClimbDto[];
}
