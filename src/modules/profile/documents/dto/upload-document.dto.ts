import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, MinLength, MaxLength } from 'class-validator';

export class UploadDocumentDto {
  @ApiProperty({
    description: 'Type of document (e.g., nid, trade_license, passport)',
    example: 'nid',
  })
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  docType: string;

  @ApiProperty({
    description: 'Document number (optional)',
    example: '1234567890123',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  docNumber?: string;

  @ApiProperty({
    description: 'URL of the uploaded document file',
    example: 'https://example.com/documents/nid_123456789.jpg',
  })
  @IsString()
  @MinLength(1)
  fileUrl: string;
}
