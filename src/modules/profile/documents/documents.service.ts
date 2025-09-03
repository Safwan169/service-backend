import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import { UploadDocumentDto } from './dto/upload-document.dto';
import { ReviewDocumentDto } from './dto/review-document.dto';
import { DocumentStatus } from '@prisma/client';

@Injectable()
export class DocumentsService {
  constructor(private readonly prisma: PrismaService) {}

  async getMyDocuments(userId: string) {
    return this.prisma.document.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async uploadDocument(userId: string, uploadDocumentDto: UploadDocumentDto) {
    const { docType, docNumber, fileUrl } = uploadDocumentDto;

    return this.prisma.document.create({
      data: {
        userId,
        docType,
        docNumber: docNumber || null,
        fileUrl,
        status: DocumentStatus.pending,
      },
    });
  }

  async deleteMyDocument(userId: string, documentId: string) {
    const document = await this.prisma.document.findFirst({
      where: { id: documentId, userId },
    });

    if (!document) {
      throw new NotFoundException('Document not found');
    }

    if (document.status === DocumentStatus.verified) {
      throw new ConflictException('Cannot delete verified document');
    }

    await this.prisma.document.delete({
      where: { id: documentId },
    });
  }

  async getDocumentsForReview(status?: DocumentStatus, userId?: string) {
    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (userId) {
      where.userId = userId;
    }

    return this.prisma.document.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            phone: true,
            email: true,
          },
        },
        verifiedByAdmin: {
          select: {
            id: true,
            fullName: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async reviewDocument(
    adminId: string,
    documentId: string,
    reviewDocumentDto: ReviewDocumentDto,
  ) {
    const { status, reason } = reviewDocumentDto;

    const document = await this.prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      throw new NotFoundException('Document not found');
    }

    // Validate reason is provided for rejected documents
    if (status === DocumentStatus.rejected && !reason) {
      throw new BadRequestException(
        'Reason is required when rejecting a document',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const updatedDocument = await tx.document.update({
        where: { id: documentId },
        data: {
          status,
          verifiedByAdminId: adminId,
          verifiedAt: new Date(),
          ...(reason && { reason }),
        },
      });

      // Create notification for the user
      await tx.notification.create({
        data: {
          userId: document.userId,
          type: 'document_review',
          channel: 'inapp',
          payload: {
            documentId: document.id,
            docType: document.docType,
            status,
            reason: reason || null,
          },
        },
      });

      return updatedDocument;
    });
  }
}
