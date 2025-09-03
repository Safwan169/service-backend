import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import { SetAvailabilityDto } from './dto/set-availability.dto';

@Injectable()
export class AvailabilityService {
  constructor(private readonly prisma: PrismaService) {}

  async getAvailability(userId: string) {
    // First ensure professional profile exists
    const professional = await this.prisma.professional.findUnique({
      where: { userId },
    });

    if (!professional) {
      return [];
    }

    return this.prisma.professionalAvailability.findMany({
      where: { professionalId: professional.id },
      orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
    });
  }

  async setAvailability(
    userId: string,
    setAvailabilityDto: SetAvailabilityDto,
  ) {
    const { slots, replaceAll = true } = setAvailabilityDto;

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

    // Validate time ranges
    for (const slot of slots) {
      if (slot.startTime >= slot.endTime) {
        throw new BadRequestException('Start time must be before end time');
      }

      if (slot.dayOfWeek < 0 || slot.dayOfWeek > 6) {
        throw new BadRequestException(
          'Day of week must be between 0 (Sunday) and 6 (Saturday)',
        );
      }

      // Validate date ranges if provided
      if (slot.effectiveFrom && slot.effectiveTo) {
        const fromDate = new Date(slot.effectiveFrom);
        const toDate = new Date(slot.effectiveTo);

        if (fromDate >= toDate) {
          throw new BadRequestException(
            'Effective from date must be before effective to date',
          );
        }
      }
    }

    return this.prisma.$transaction(async (tx) => {
      // Delete existing availability if replaceAll is true
      if (replaceAll) {
        await tx.professionalAvailability.deleteMany({
          where: { professionalId: professional.id },
        });
      }

      // Create new availability slots
      const availabilitySlots = slots.map((slot) => ({
        professionalId: professional.id,
        dayOfWeek: slot.dayOfWeek,
        startTime: new Date(`1970-01-01T${slot.startTime}`),
        endTime: new Date(`1970-01-01T${slot.endTime}`),
        isRecurring: slot.isRecurring !== undefined ? slot.isRecurring : true,
        effectiveFrom: slot.effectiveFrom ? new Date(slot.effectiveFrom) : null,
        effectiveTo: slot.effectiveTo ? new Date(slot.effectiveTo) : null,
      }));

      await tx.professionalAvailability.createMany({
        data: availabilitySlots,
      });

      // Return updated availability
      return tx.professionalAvailability.findMany({
        where: { professionalId: professional.id },
        orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
      });
    });
  }
}
