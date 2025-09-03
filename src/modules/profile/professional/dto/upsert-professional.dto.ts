import { ApiProperty } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsNumber,
  IsEnum,
  Min,
  MaxLength,
} from 'class-validator';
import { ProviderStatus } from '@prisma/client';

export class UpsertProfessionalDto {
  @ApiProperty({
    description: 'Professional bio/description',
    example:
      'Experienced electrician with 10+ years in residential and commercial work.',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  bio?: string;

  @ApiProperty({
    description: 'Years of experience',
    example: 5,
    minimum: 0,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  experienceYears?: number;

  @ApiProperty({
    description: 'Professional status (users cannot set to suspended)',
    enum: ProviderStatus,
    example: ProviderStatus.active,
    required: false,
  })
  @IsOptional()
  @IsEnum(ProviderStatus)
  status?: ProviderStatus;
}
