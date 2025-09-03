import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import { BulkUpsertPricingDto } from './dto/bulk-upsert-pricing.dto';
import { PricingType } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class PricingService {
  constructor(private readonly prisma: PrismaService) {}

  async getPricing(userId: string) {
    // First ensure professional profile exists
    const professional = await this.prisma.professional.findUnique({
      where: { userId },
    });

    if (!professional) {
      return [];
    }

    return this.prisma.servicePricing.findMany({
      where: { professionalId: professional.id },
      include: {
        service: {
          include: {
            i18n: {
              where: { locale: 'en' },
            },
          },
        },
      },
      orderBy: [{ serviceId: 'asc' }, { pricingType: 'asc' }],
    });
  }

  async upsertPricing(
    userId: string,
    bulkUpsertPricingDto: BulkUpsertPricingDto,
  ) {
    const { items, remove } = bulkUpsertPricingDto;

    // First ensure professional profile exists
    let professional = await this.prisma.professional.findUnique({
      where: { userId },
    });

    if (!professional) {
      // Create professional profile if it doesn't exist
      professional = await this.prisma.professional.create({
        data: {
          userId,
          experienceYears: 0,
        },
      });
    }

    return this.prisma.$transaction(async (tx) => {
      // Remove pricing entries if specified
      if (remove && remove.length > 0) {
        for (const item of remove) {
          await tx.servicePricing.deleteMany({
            where: {
              professionalId: professional.id,
              serviceId: item.serviceId,
              pricingType: item.pricingType,
            },
          });
        }
      }

      // Add or update pricing entries
      if (items && items.length > 0) {
        for (const item of items) {
          // Validate pricing type
          if (!Object.values(PricingType).includes(item.pricingType)) {
            throw new BadRequestException(
              `Invalid pricing type: ${item.pricingType}`,
            );
          }

          // Validate base price
          if (item.basePrice < 0) {
            throw new BadRequestException('Base price cannot be negative');
          }

          // Check if service exists
          const service = await tx.service.findUnique({
            where: { id: item.serviceId },
          });

          if (!service) {
            throw new NotFoundException(
              `Service with ID ${item.serviceId} not found`,
            );
          }

          // Format price to 2 decimal places
          const formattedPrice = new Decimal(item.basePrice.toFixed(2));

          await tx.servicePricing.upsert({
            where: {
              professionalId_serviceId_pricingType: {
                professionalId: professional.id,
                serviceId: item.serviceId,
                pricingType: item.pricingType,
              },
            },
            update: {
              basePrice: formattedPrice,
              unit: item.unit || null,
              isActive: item.isActive !== undefined ? item.isActive : true,
            },
            create: {
              professionalId: professional.id,
              serviceId: item.serviceId,
              pricingType: item.pricingType,
              basePrice: formattedPrice,
              unit: item.unit || null,
              isActive: item.isActive !== undefined ? item.isActive : true,
            },
          });
        }
      }

      // Return updated pricing
      return tx.servicePricing.findMany({
        where: { professionalId: professional.id },
        include: {
          service: {
            include: {
              i18n: {
                where: { locale: 'en' },
              },
            },
          },
        },
        orderBy: [{ serviceId: 'asc' }, { pricingType: 'asc' }],
      });
    });
  }
}
