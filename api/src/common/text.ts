import { applyDecorators } from '@nestjs/common';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

/** 앞뒤 공백을 지운 뒤 비어 있으면 거절하는 글자 항목 */
export const Text = (maxLength: number) =>
  applyDecorators(
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString(),
    IsNotEmpty(),
    MaxLength(maxLength),
  );

/** 비워 둘 수 있는 글자 항목. 보낸다면 빈 글자는 받지 않습니다. */
export const OptionalText = (maxLength: number) => applyDecorators(IsOptional(), Text(maxLength));
