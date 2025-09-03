import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { DocumentStatus } from '@prisma/client';

export class ReviewDocumentDto {
  @ApiProperty({
    description: 'Review decision',
    enum: DocumentStatus,
    example: DocumentStatus.verified,
  })
  @IsEnum(DocumentStatus)
  status: DocumentStatus;

  @ApiProperty({
    description: 'Reason for rejection (required if status is rejected)',
    example: 'Document image is unclear',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}
