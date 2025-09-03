import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { JwtAccessGuard } from '../../../modules/auth/guards/jwt-access.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { User, UserRole, DocumentStatus } from '@prisma/client';
import { DocumentsService } from './documents.service';
import { UploadDocumentDto } from './dto/upload-document.dto';
import { ReviewDocumentDto } from './dto/review-document.dto';

@ApiTags('documents')
@ApiBearerAuth()
@Controller()
@UseGuards(JwtAccessGuard)
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Get('me/pro/documents')
  @ApiOperation({ summary: 'Get my documents' })
  @ApiResponse({
    status: 200,
    description: 'Documents retrieved successfully',
  })
  async getMyDocuments(@CurrentUser() user: User) {
    return this.documentsService.getMyDocuments(user.id);
  }

  @Post('me/pro/documents')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Upload document metadata' })
  @ApiResponse({
    status: 201,
    description: 'Document uploaded successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data',
  })
  async uploadDocument(
    @CurrentUser() user: User,
    @Body() uploadDocumentDto: UploadDocumentDto,
  ) {
    return this.documentsService.uploadDocument(user.id, uploadDocumentDto);
  }

  @Delete('me/pro/documents/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete my document' })
  @ApiParam({ name: 'id', description: 'Document ID' })
  @ApiResponse({
    status: 204,
    description: 'Document deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Document not found',
  })
  @ApiResponse({
    status: 409,
    description: 'Cannot delete verified document',
  })
  async deleteMyDocument(
    @CurrentUser() user: User,
    @Param('id') documentId: string,
  ) {
    await this.documentsService.deleteMyDocument(user.id, documentId);
  }

  @Get('admin/documents')
  @UseGuards(RolesGuard)
  @Roles(UserRole.admin)
  @ApiOperation({ summary: 'Get documents for admin review' })
  @ApiQuery({ name: 'status', enum: DocumentStatus, required: false })
  @ApiQuery({ name: 'userId', required: false })
  @ApiResponse({
    status: 200,
    description: 'Documents retrieved successfully',
  })
  async getDocumentsForReview(
    @Query('status') status?: DocumentStatus,
    @Query('userId') userId?: string,
  ) {
    return this.documentsService.getDocumentsForReview(status, userId);
  }

  @Post('admin/documents/:id/review')
  @UseGuards(RolesGuard)
  @Roles(UserRole.admin)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Review document (verify or reject)' })
  @ApiParam({ name: 'id', description: 'Document ID' })
  @ApiResponse({
    status: 200,
    description: 'Document reviewed successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data',
  })
  @ApiResponse({
    status: 404,
    description: 'Document not found',
  })
  async reviewDocument(
    @CurrentUser() user: User,
    @Param('id') documentId: string,
    @Body() reviewDocumentDto: ReviewDocumentDto,
  ) {
    return this.documentsService.reviewDocument(
      user.id,
      documentId,
      reviewDocumentDto,
    );
  }
}
