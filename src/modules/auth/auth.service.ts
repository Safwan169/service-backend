import {
  Injectable,
  Logger,
  UnauthorizedException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../database/prisma.service';
import { PasswordHasherService } from './hashing/password-hasher.service';
import { OtpService } from './otp/otp.service';
import { MailService } from './email/mail.service';
import { normalizeEmail } from './utils/email.utils';
import { JwtPayload, JwtRefreshPayload, TokenPair } from './utils/jwt.types';
import { randomUUID } from 'crypto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private prisma: PrismaService,
    private passwordHasher: PasswordHasherService,
    private otpService: OtpService,
    private mailService: MailService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async register(
    email: string,
    phone: string,
    fullName: string,
    password?: string,
  ) {
    const normalizedEmail = normalizeEmail(email);

    // Check if user already exists
    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: normalizedEmail }, { phone }],
      },
    });

    if (existingUser) {
      throw new ConflictException(
        'User with this email or phone already exists',
      );
    }

    // Create user
    const userData: any = {
      email: normalizedEmail,
      phone,
      fullName,
      role: 'customer',
      isVerified: false,
    };

    if (password) {
      userData.passwordHash = await this.passwordHasher.hashPassword(password);
    }

    const user = await this.prisma.user.create({
      data: userData,
    });

    // Generate and send OTP
    this.logger.log('🔄 Generating OTP for registration...');
    const otpResult = await this.otpService.generate(normalizedEmail, user.id);
    this.logger.log(
      `🔐 Generated OTP: ${otpResult.code} (TTL: ${otpResult.ttlSec}s)`,
    );

    const hashedOtp = await this.passwordHasher.hashOtp(otpResult.code);
    this.logger.log('🔒 OTP hashed and ready to store');

    await this.otpService.storeOtp(
      normalizedEmail,
      'otp_register',
      hashedOtp,
      otpResult.ttlSec,
      otpResult.expiresAt,
      user.id,
    );
    this.logger.log('💾 OTP stored in database');

    this.logger.log('📧 Sending OTP email...');
    await this.mailService.sendOtpEmail(
      normalizedEmail,
      otpResult.code,
      Math.floor(otpResult.ttlSec / 60),
    );
    this.logger.log('✅ OTP email sent successfully');

    this.logger.log(`User registered: ${user.id} - ${normalizedEmail}`);

    return {
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        fullName: user.fullName,
        role: user.role,
        isVerified: user.isVerified,
      },
      message: 'OTP sent to email',
    };
  }

  async verifyOtp(email: string, otp: string) {
    const normalizedEmail = normalizeEmail(email);

    // Verify OTP
    const isValid = await this.otpService.verifyOtp(
      normalizedEmail,
      'otp_register',
      otp,
    );

    if (!isValid) {
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    // Update user verification status
    const user = await this.prisma.user.update({
      where: { email: normalizedEmail },
      data: { isVerified: true },
    });

    // Generate tokens
    const tokens = await this.generateTokens(user);

    this.logger.log(`User verified: ${user.id} - ${normalizedEmail}`);

    return {
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        fullName: user.fullName,
        role: user.role,
        isVerified: user.isVerified,
      },
      token: tokens,
    };
  }

  async loginWithPassword(identifier: string, password: string) {
    const normalizedIdentifier = normalizeEmail(identifier);

    // Find user by email or phone
    const user = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: normalizedIdentifier }, { phone: identifier }],
      },
    });

    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isValidPassword = await this.passwordHasher.verifyPassword(
      password,
      user.passwordHash,
    );

    if (!isValidPassword) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = await this.generateTokens(user);

    this.logger.log(`User logged in with password: ${user.id} - ${user.email}`);

    return {
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        fullName: user.fullName,
        role: user.role,
        isVerified: user.isVerified,
      },
      token: tokens,
    };
  }

  async requestLoginOtp(email: string) {
    const normalizedEmail = normalizeEmail(email);

    // Check if user exists
    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    // Check rate limit
    await this.otpService.checkRateLimit(normalizedEmail);

    // Generate and send OTP
    const otpResult = await this.otpService.generate(normalizedEmail, user.id);
    const hashedOtp = await this.passwordHasher.hashOtp(otpResult.code);

    await this.otpService.storeOtp(
      normalizedEmail,
      'otp_login',
      hashedOtp,
      otpResult.ttlSec,
      otpResult.expiresAt,
      user.id,
    );

    await this.mailService.sendOtpEmail(
      normalizedEmail,
      otpResult.code,
      Math.floor(otpResult.ttlSec / 60),
    );

    this.logger.log(`Login OTP sent to: ${normalizedEmail}`);

    return { message: 'OTP sent' };
  }

  async verifyLoginOtp(email: string, otp: string) {
    const normalizedEmail = normalizeEmail(email);

    // Verify OTP
    const isValid = await this.otpService.verifyOtp(
      normalizedEmail,
      'otp_login',
      otp,
    );

    if (!isValid) {
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    // Get user
    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    const tokens = await this.generateTokens(user);

    this.logger.log(`User logged in with OTP: ${user.id} - ${normalizedEmail}`);

    return {
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        fullName: user.fullName,
        role: user.role,
        isVerified: user.isVerified,
      },
      token: tokens,
    };
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>('jwt.refreshSecret'),
      }) as JwtRefreshPayload;

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
      });

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      const tokens = await this.generateTokens(user);

      this.logger.log(`Token refreshed for user: ${user.id}`);

      return {
        token: tokens,
      };
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async requestPasswordReset(email: string) {
    const normalizedEmail = normalizeEmail(email);

    // Check if user exists
    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user) {
      // Don't reveal if user exists or not
      return {
        message: 'If the email exists, a password reset code has been sent',
      };
    }

    // Check rate limit
    await this.otpService.checkRateLimit(normalizedEmail);

    // Generate and send OTP
    const otpResult = await this.otpService.generate(normalizedEmail, user.id);
    const hashedOtp = await this.passwordHasher.hashOtp(otpResult.code);

    await this.otpService.storeOtp(
      normalizedEmail,
      'otp_password_reset',
      hashedOtp,
      otpResult.ttlSec,
      otpResult.expiresAt,
      user.id,
    );

    await this.mailService.sendPasswordResetEmail(
      normalizedEmail,
      otpResult.code,
      Math.floor(otpResult.ttlSec / 60),
    );

    this.logger.log(`Password reset OTP sent to: ${normalizedEmail}`);

    return {
      message: 'If the email exists, a password reset code has been sent',
    };
  }

  async confirmPasswordReset(email: string, otp: string, newPassword: string) {
    const normalizedEmail = normalizeEmail(email);

    // Verify OTP
    const isValid = await this.otpService.verifyOtp(
      normalizedEmail,
      'otp_password_reset',
      otp,
    );

    if (!isValid) {
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    // Update password
    const hashedPassword = await this.passwordHasher.hashPassword(newPassword);

    await this.prisma.user.update({
      where: { email: normalizedEmail },
      data: { passwordHash: hashedPassword },
    });

    this.logger.log(`Password reset completed for: ${normalizedEmail}`);

    return { message: 'Password reset successfully' };
  }

  async logout() {
    // Stateless logout - just return success message
    // Client should delete tokens
    return { message: 'Logged out' };
  }

  private async generateTokens(user: any): Promise<TokenPair> {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
    };

    const refreshPayload: JwtRefreshPayload = {
      sub: user.id,
      jti: randomUUID(),
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('jwt.accessSecret'),
        expiresIn: this.configService.get<string>('jwt.accessExpires'),
      }),
      this.jwtService.signAsync(refreshPayload, {
        secret: this.configService.get<string>('jwt.refreshSecret'),
        expiresIn: this.configService.get<string>('jwt.refreshExpires'),
      }),
    ]);

    return {
      accessToken,
      refreshToken,
    };
  }
}
