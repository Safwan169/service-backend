import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsNumber,
  IsString,
  IsBoolean,
  IsOptional,
  ValidateNested,
  Min,
  Max,
  IsDateString,
} from 'class-validator';
import { Type } from 'class-transformer';

class AvailabilitySlotDto {
  @ApiProperty({
    description: 'Day of week (0=Sunday, 1=Monday, ..., 6=Saturday)',
    example: 1,
    minimum: 0,
    maximum: 6,
  })
  @IsNumber()
  @Min(0)
  @Max(6)
  dayOfWeek: number;

  @ApiProperty({
    description: 'Start time in HH:MM:SS format',
    example: '09:00:00',
  })
  @IsString()
  startTime: string;

  @ApiProperty({
    description: 'End time in HH:MM:SS format',
    example: '17:00:00',
  })
  @IsString()
  endTime: string;

  @ApiProperty({
    description: 'Whether this is a recurring slot',
    example: true,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isRecurring?: boolean;

  @ApiProperty({
    description: 'Effective from date (ISO format)',
    example: '2024-01-01',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  effectiveFrom?: string;

  @ApiProperty({
    description: 'Effective to date (ISO format)',
    example: '2024-12-31',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  effectiveTo?: string;
}

export class SetAvailabilityDto {
  @ApiProperty({
    description: 'Availability slots',
    type: [AvailabilitySlotDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AvailabilitySlotDto)
  slots: AvailabilitySlotDto[];

  @ApiProperty({
    description: 'Whether to replace all existing availability',
    example: true,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  replaceAll?: boolean;
}
