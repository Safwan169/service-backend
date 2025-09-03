import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNumber,
  IsOptional,
  IsBoolean,
  MinLength,
  MaxLength,
} from 'class-validator';

export class UpdateAddressDto {
  @ApiProperty({
    description: 'Address label (e.g., Home, Office)',
    example: 'Home',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  label?: string;

  @ApiProperty({
    description: 'First line of address',
    example: '123 Main Street',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  addressLine1?: string;

  @ApiProperty({
    description: 'Second line of address (optional)',
    example: 'Apt 4B',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  addressLine2?: string;

  @ApiProperty({
    description: 'Area/Neighborhood',
    example: 'Dhanmondi',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  area?: string;

  @ApiProperty({
    description: 'City',
    example: 'Dhaka',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  city?: string;

  @ApiProperty({
    description: 'District',
    example: 'Dhaka',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  district?: string;

  @ApiProperty({
    description: 'Postal code',
    example: '1205',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(20)
  postalCode?: string;

  @ApiProperty({
    description: 'Latitude coordinate (6 decimal places)',
    example: 23.75,
    required: false,
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 6 })
  lat?: number;

  @ApiProperty({
    description: 'Longitude coordinate (6 decimal places)',
    example: 90.4,
    required: false,
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 6 })
  lng?: number;

  @ApiProperty({
    description: 'Whether this is the default address',
    example: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}
