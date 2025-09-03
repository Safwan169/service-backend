import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsString,
  IsEnum,
  IsOptional,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { UpsertPricingDto } from './upsert-pricing.dto';
import { PricingType } from '@prisma/client';

class RemovePricingItemDto {
  @ApiProperty({
    description: 'Service ID to remove pricing for',
    example: 'service-uuid-123',
  })
  @IsString()
  serviceId: string;

  @ApiProperty({
    description: 'Pricing type to remove',
    enum: PricingType,
    example: PricingType.hourly,
  })
  @IsEnum(PricingType)
  pricingType: PricingType;
}

export class BulkUpsertPricingDto {
  @ApiProperty({
    description: 'Pricing items to add or update',
    type: [UpsertPricingDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpsertPricingDto)
  items: UpsertPricingDto[];

  @ApiProperty({
    description: 'Pricing items to remove',
    type: [RemovePricingItemDto],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RemovePricingItemDto)
  remove?: RemovePricingItemDto[];
}
