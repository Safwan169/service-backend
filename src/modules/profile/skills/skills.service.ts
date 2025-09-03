import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import { UpsertSkillsDto } from './dto/upsert-skills.dto';
import { ExperienceLevel } from '@prisma/client';

@Injectable()
export class SkillsService {
  constructor(private readonly prisma: PrismaService) {}

  async getSkills(userId: string) {
    // First ensure professional profile exists
    const professional = await this.prisma.professional.findUnique({
      where: { userId },
    });

    if (!professional) {
      return [];
    }

    return this.prisma.professionalSkill.findMany({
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
    });
  }

  async upsertSkills(userId: string, upsertSkillsDto: UpsertSkillsDto) {
    const { addOrUpdate, remove } = upsertSkillsDto;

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
      // Remove skills if specified
      if (remove && remove.length > 0) {
        await tx.professionalSkill.deleteMany({
          where: {
            professionalId: professional.id,
            serviceId: { in: remove },
          },
        });
      }

      // Add or update skills
      if (addOrUpdate && addOrUpdate.length > 0) {
        for (const skill of addOrUpdate) {
          // Validate experience level
          if (!Object.values(ExperienceLevel).includes(skill.experienceLevel)) {
            throw new BadRequestException(
              `Invalid experience level: ${skill.experienceLevel}`,
            );
          }

          // Check if service exists
          const service = await tx.service.findUnique({
            where: { id: skill.serviceId },
          });

          if (!service) {
            throw new NotFoundException(
              `Service with ID ${skill.serviceId} not found`,
            );
          }

          await tx.professionalSkill.upsert({
            where: {
              professionalId_serviceId: {
                professionalId: professional.id,
                serviceId: skill.serviceId,
              },
            },
            update: {
              experienceLevel: skill.experienceLevel,
            },
            create: {
              professionalId: professional.id,
              serviceId: skill.serviceId,
              experienceLevel: skill.experienceLevel,
              isVerified: false, // Users cannot set this themselves
            },
          });
        }
      }

      // Return updated skills
      return tx.professionalSkill.findMany({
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
      });
    });
  }
}
