import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import { UpsertProfessionalDto } from './dto/upsert-professional.dto';
import { ProviderStatus } from '@prisma/client';

@Injectable()
export class ProfessionalService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfessionalProfile(userId: string) {
    const professional = await this.prisma.professional.findUnique({
      where: { userId },
      include: {
        skills: {
          include: {
            service: {
              include: {
                i18n: {
                  where: { locale: 'en' },
                },
              },
            },
          },
        },
        availability: true,
        pricing: {
          include: {
            service: {
              include: {
                i18n: {
                  where: { locale: 'en' },
                },
              },
            },
          },
        },
      },
    });

    if (!professional) {
      return null;
    }

    return {
      ...professional,
      skills: professional.skills.map((skill) => ({
        ...skill,
        serviceName: skill.service.i18n[0]?.name || 'Unknown Service',
      })),
      pricing: professional.pricing.map((price) => ({
        ...price,
        serviceName: price.service.i18n[0]?.name || 'Unknown Service',
      })),
    };
  }

  async upsertProfessionalProfile(
    userId: string,
    upsertProfessionalDto: UpsertProfessionalDto,
  ) {
    const { bio, experienceYears, status } = upsertProfessionalDto;

    // Prevent users from setting status to 'suspended'
    if (status === ProviderStatus.suspended) {
      throw new BadRequestException(
        'Users cannot set their status to suspended',
      );
    }

    // Validate experience years
    if (experienceYears !== undefined && experienceYears < 0) {
      throw new BadRequestException('Experience years cannot be negative');
    }

    return this.prisma.professional.upsert({
      where: { userId },
      update: {
        ...(bio !== undefined && { bio }),
        ...(experienceYears !== undefined && { experienceYears }),
        ...(status && { status }),
      },
      create: {
        userId,
        bio: bio || null,
        experienceYears: experienceYears || 0,
        status: status || ProviderStatus.active,
      },
    });
  }
}
