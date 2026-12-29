import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsHexColor,
  IsIn,
  IsInt,
  IsOptional,
  IsUrl,
  Length,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { IsPastOrToday } from '../common/calendar-date';
import { OptionalText, Text } from '../common/text';
import {
  CHECK_ITEMS,
  type CheckItem,
  GYM_STATUSES,
  type GymStatus,
  PARKING_TYPES,
  type ParkingType,
} from './gym.entity';
import { PRICE_KINDS, type PriceKind } from './gym-price.entity';

const V_GRADE = /^V(B|\d|1[0-7])[+-]?$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
// 화면에서 그대로 링크가 되므로 http와 https만 받습니다.
const LINK = { protocols: ['http', 'https'], require_protocol: true };

export class HoursDto {
  @IsInt()
  @Min(0)
  @Max(6)
  weekday: number;

  @IsBoolean()
  closed: boolean;

  @ValidateIf((hours: HoursDto) => !hours.closed)
  @Matches(TIME)
  opensAt?: string | null;

  @ValidateIf((hours: HoursDto) => !hours.closed)
  @Matches(TIME)
  closesAt?: string | null;
}

export class PriceDto {
  @IsIn(PRICE_KINDS)
  kind: PriceKind;

  @Text(50)
  name: string;

  @IsInt()
  @Min(0)
  @Max(100_000_000)
  amount: number;

  @OptionalText(200)
  memo?: string | null;
}

export class GradeDto {
  /** 이미 있는 난이도를 고칠 때만 보냅니다. */
  @IsOptional()
  @IsInt()
  @Min(1)
  id?: number;

  @Text(30)
  name: string;

  @IsHexColor()
  @Length(7, 7)
  color: string;

  @IsOptional()
  @Matches(V_GRADE)
  vMin?: string | null;

  @IsOptional()
  @Matches(V_GRADE)
  vMax?: string | null;
}

export class GymInputDto {
  @Text(100)
  name: string;

  @Text(30)
  region: string;

  @Text(255)
  address: string;

  @OptionalText(30)
  phone?: string | null;

  @IsOptional()
  @IsUrl(LINK)
  @MaxLength(500)
  mapUrl?: string | null;

  @IsOptional()
  @IsUrl(LINK)
  @MaxLength(500)
  websiteUrl?: string | null;

  @IsIn(PARKING_TYPES)
  parkingType: ParkingType;

  @OptionalText(500)
  parkingMemo?: string | null;

  @OptionalText(500)
  closureNote?: string | null;

  /** 보내지 않으면 새 암장은 영업 중으로, 고칠 때는 지금 상태로 둡니다. */
  @IsOptional()
  @IsIn(GYM_STATUSES)
  status?: GymStatus;

  @IsPastOrToday()
  verifiedOn: string;

  @IsArray()
  @ArrayUnique()
  @IsIn(CHECK_ITEMS, { each: true })
  needsCheck: CheckItem[];

  @IsArray()
  @ArrayMaxSize(7)
  @ArrayUnique((hours?: HoursDto) => hours?.weekday)
  @ValidateNested({ each: true })
  @Type(() => HoursDto)
  hours: HoursDto[];

  @IsArray()
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => PriceDto)
  prices: PriceDto[];

  /** 쉬운 순서로 보냅니다. */
  @IsArray()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => GradeDto)
  grades: GradeDto[];
}
