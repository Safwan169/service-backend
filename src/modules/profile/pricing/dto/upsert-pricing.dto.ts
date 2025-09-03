import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNumber,
  IsEnum,
  IsOptional,
  IsBoolean,
  Min,
} from 'class-validator';
import { PricingType } from '@prisma/client';

export class UpsertPricingDto {
  @ApiProperty({
    description: 'Service ID',
    example: 'service-uuid-123',
  })
  @IsString()
  serviceId: string;

  @ApiProperty({
    description: 'Pricing type',
    enum: PricingType,
    example: PricingType.hourly,
  })
  @IsEnum(PricingType)
  pricingType: PricingType;

  @ApiProperty({
    description: 'Base price (formatted to 2 decimal places)',
    example: 150.0,
    minimum: 0,
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  basePrice: number;

  @ApiProperty({
    description: 'Unit of pricing (e.g., hour, visit, job)',
    example: 'hour',
    required: false,
  })
  @IsOptional()
  @IsString()
  unit?: string;

  @ApiProperty({
    description: 'Whether this pricing is active',
    example: true,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
