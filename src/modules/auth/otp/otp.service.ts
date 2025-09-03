import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../../database/prisma.service';
import { PasswordHasherService } from '../hashing/password-hasher.service';
import { generateOtpCode } from '../utils/email.utils';

export interface OtpResult {
  code: string;
  ttlSec: number;
  expiresAt: Date;
}

@Injectable()
export class OtpService {
  private readonly logger = new Logger(OtpService.name);

  constructor(
    private prisma: PrismaService,
    private passwordHasher: PasswordHasherService,
    private configService: ConfigService,
  ) {}

  async generate(_email: string, _userId?: string): Promise<OtpResult> {
    // const normalizedEmail = normalizeEmail(email);
    const ttlSec = this.configService.get<number>('otp.ttlSec');
    const length = this.configService.get<number>('otp.length');

    const code = generateOtpCode(length);
    // const hashedCode = await this.passwordHasher.hashOtp(code);
    const expiresAt = new Date(Date.now() + ttlSec * 1000);

    return {
      code,
      ttlSec,
      expiresAt,
    };
  }

  async storeOtp(
    email: string,
    type: 'otp_register' | 'otp_login' | 'otp_password_reset',
    hashedCode: string,
    ttlSec: number,
    expiresAt: Date,
    userId?: string,
  ): Promise<void> {
    // const normalizedEmail = normalizeEmail(email);

    const payload = {
      email: normalizedEmail,
      otpHashed: hashedCode,
      ttlSec,
      expiresAt: expiresAt.toISOString(),
      consumed: false,
    };

    await this.prisma.notification.create({
      data: {
        userId: userId || 'temp', // Will be updated when user is created
        type,
        channel: 'email',
        payload: payload as any,
        sentAt: new Date(),
      },
    });

    this.logger.log(`OTP stored for ${type} - ${normalizedEmail}`);
  }

  async verifyOtp(
    email: string,
    type: 'otp_register' | 'otp_login' | 'otp_password_reset',
    code: string,
  ): Promise<boolean> {
    // const normalizedEmail = normalizeEmail(email);

    // Find the latest unexpired notification
    const notification = await this.prisma.notification.findFirst({
      where: {
        type,
        channel: 'email',
        readAt: null,
        createdAt: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000), // Within last 24 hours
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    if (!notification) {
      this.logger.warn(`No OTP found for ${type} - ${normalizedEmail}`);
      return false;
    }

    const payload = notification.payload as any;

    // Check if already consumed
    if (payload.consumed) {
      this.logger.warn(`OTP already consumed for ${type} - ${normalizedEmail}`);
      return false;
    }

    // Check if expired
    const expiresAt = new Date(payload.expiresAt);
    if (expiresAt < new Date()) {
      this.logger.warn(`OTP expired for ${type} - ${normalizedEmail}`);
      return false;
    }

    // Verify the code
    const isValid = await this.passwordHasher.verifyOtp(
      code,
      payload.otpHashed,
    );

    if (isValid) {
      // Mark as consumed
      await this.prisma.notification.update({
        where: { id: notification.id },
        data: {
          readAt: new Date(),
          payload: {
            ...payload,
            consumed: true,
          } as any,
        },
      });

      this.logger.log(
        `OTP verified successfully for ${type} - ${normalizedEmail}`,
      );
    } else {
      this.logger.warn(`Invalid OTP for ${type} - ${normalizedEmail}`);
    }

    return isValid;
  }

  async checkRateLimit(_email: string): Promise<void> {
    // const normalizedEmail = normalizeEmail(email);
    const rateLimit = this.configService.get<number>('otp.rateLimitPerHour');

    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

    const recentCount = await this.prisma.notification.count({
      where: {
        channel: 'email',
        type: {
          in: ['otp_login', 'otp_register', 'otp_password_reset'],
        },
        createdAt: {
          gte: oneHourAgo,
        },
        payload: {
          path: ['email'],
          equals: normalizedEmail,
        },
      },
    });

    if (recentCount >= rateLimit) {
      this.logger.warn(
        `Rate limit exceeded for ${normalizedEmail}: ${recentCount}/${rateLimit}`,
      );
      throw new HttpException(
        'Too many OTP requests. Please try again later.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }

  async getLatestOtpNotification(
    email: string,
    type: 'otp_register' | 'otp_login' | 'otp_password_reset',
  ) {
    // const normalizedEmail = normalizeEmail(email);

    return this.prisma.notification.findFirst({
      where: {
        type,
        channel: 'email',
        readAt: null,
        createdAt: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000), // Within last 24 hours
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}
