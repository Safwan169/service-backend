import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { User, Gender } from '@prisma/client';

@Injectable()
export class ProfileService {
  constructor(private readonly prisma: PrismaService) {}

  async getMe(userId: string): Promise<Partial<User>> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        role: true,
        phone: true,
        email: true,
        fullName: true,
        gender: true,
        dob: true,
        avatarUrl: true,
        isVerified: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async updateMe(
    userId: string,
    updateProfileDto: UpdateProfileDto,
  ): Promise<Partial<User>> {
    const { fullName, gender, dob, avatarUrl } = updateProfileDto;

    // Validate date format if provided
    if (dob) {
      const date = new Date(dob);
      if (isNaN(date.getTime())) {
        throw new BadRequestException(
          'Invalid date format. Use ISO date string.',
        );
      }
    }

    // Validate gender if provided
    if (gender && !Object.values(Gender).includes(gender)) {
      throw new BadRequestException('Invalid gender value');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(fullName && { fullName }),
        ...(gender && { gender }),
        ...(dob && { dob: new Date(dob) }),
        ...(avatarUrl !== undefined && { avatarUrl }),
      },
      select: {
        id: true,
        role: true,
        phone: true,
        email: true,
        fullName: true,
        gender: true,
        dob: true,
        avatarUrl: true,
        isVerified: true,
      },
    });

    return updatedUser;
  }
}
