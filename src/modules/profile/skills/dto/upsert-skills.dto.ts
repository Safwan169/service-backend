import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsString,
  IsEnum,
  IsOptional,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ExperienceLevel } from '@prisma/client';

class SkillItemDto {
  @ApiProperty({
    description: 'Service ID',
    example: 'service-uuid-123',
  })
  @IsString()
  serviceId: string;

  @ApiProperty({
    description: 'Experience level',
    enum: ExperienceLevel,
    example: ExperienceLevel.mid,
  })
  @IsEnum(ExperienceLevel)
  experienceLevel: ExperienceLevel;
}

export class UpsertSkillsDto {
  @ApiProperty({
    description: 'Skills to add or update',
    type: [SkillItemDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SkillItemDto)
  addOrUpdate: SkillItemDto[];

  @ApiProperty({
    description: 'Service IDs to remove',
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  remove?: string[];
}
