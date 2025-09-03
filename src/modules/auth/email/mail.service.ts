import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.initializeTransporter();
  }

  private initializeTransporter() {
    const isFake = this.configService.get<boolean>('email.mailFake');

    if (isFake) {
      this.logger.log(
        '📧 Mail service initialized - using console logging for development',
      );
      return;
    }

    // Real SMTP configuration
    const smtpConfig = {
      host: this.configService.get<string>('email.smtpHost'),
      port: this.configService.get<number>('email.smtpPort'),
      secure: false, // true for 465, false for other ports
      auth: {
        user: this.configService.get<string>('email.smtpUser'),
        pass: this.configService.get<string>('email.smtpPass'),
      },
    };

    this.transporter = nodemailer.createTransport(smtpConfig);
    this.logger.log('📧 Mail service initialized - using real SMTP server');
  }

  async sendOtpEmail(
    email: string,
    otp: string,
    ttlMinutes: number,
  ): Promise<void> {
    const subject = 'Your Verification Code';
    const text = `Your verification code is ${otp}. It expires in ${ttlMinutes} minutes.`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Your Verification Code</h2>
        <p>Hello,</p>
        <p>Your verification code is:</p>
        <div style="background-color: #f4f4f4; padding: 20px; text-align: center; margin: 20px 0;">
          <h1 style="color: #007bff; font-size: 32px; margin: 0; letter-spacing: 5px;">${otp}</h1>
        </div>
        <p>This code will expire in <strong>${ttlMinutes} minutes</strong>.</p>
        <p>If you didn't request this code, please ignore this email.</p>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
        <p style="color: #666; font-size: 12px;">This is an automated message, please do not reply.</p>
      </div>
    `;

    const isFake = this.configService.get<boolean>('email.mailFake');

    if (isFake) {
      // Enhanced logging for debugging
      this.logger.log('='.repeat(50));
      this.logger.log('📧 EMAIL OTP SENDING (FAKE MODE)');
      this.logger.log('='.repeat(50));
      this.logger.log(`📧 To: ${email}`);
      this.logger.log(`📧 Subject: ${subject}`);
      this.logger.log(`📧 Body: ${text}`);
      this.logger.log('='.repeat(50));
      this.logger.log(`🔐 OTP CODE: ${otp}`);
      this.logger.log(`⏰ Valid for: ${ttlMinutes} minutes`);
      this.logger.log('='.repeat(50));
      this.logger.log('✅ OTP EMAIL SENT SUCCESSFULLY (Console Log)');
      this.logger.log('='.repeat(50));
      return;
    }

    // Send real email
    try {
      const mailOptions = {
        from: this.configService.get<string>('email.mailFrom'),
        to: email,
        subject: subject,
        text: text,
        html: html,
      };

      this.logger.log(`📧 Sending OTP email to: ${email}`);
      const result = await this.transporter.sendMail(mailOptions);
      this.logger.log(
        `✅ OTP email sent successfully. Message ID: ${result.messageId}`,
      );
    } catch (error) {
      this.logger.error(`❌ Failed to send OTP email to ${email}:`, error);
      throw new Error(`Failed to send email: ${error.message}`);
    }
  }

  async sendPasswordResetEmail(
    email: string,
    otp: string,
    ttlMinutes: number,
  ): Promise<void> {
    const subject = 'Password Reset Verification Code';
    const text = `Your password reset verification code is ${otp}. It expires in ${ttlMinutes} minutes.`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Password Reset Verification</h2>
        <p>Hello,</p>
        <p>You requested a password reset. Your verification code is:</p>
        <div style="background-color: #f4f4f4; padding: 20px; text-align: center; margin: 20px 0;">
          <h1 style="color: #dc3545; font-size: 32px; margin: 0; letter-spacing: 5px;">${otp}</h1>
        </div>
        <p>This code will expire in <strong>${ttlMinutes} minutes</strong>.</p>
        <p>If you didn't request a password reset, please ignore this email and your password will remain unchanged.</p>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
        <p style="color: #666; font-size: 12px;">This is an automated message, please do not reply.</p>
      </div>
    `;

    const isFake = this.configService.get<boolean>('email.mailFake');

    if (isFake) {
      // Enhanced logging for debugging
      this.logger.log('='.repeat(50));
      this.logger.log('📧 PASSWORD RESET EMAIL SENDING (FAKE MODE)');
      this.logger.log('='.repeat(50));
      this.logger.log(`📧 To: ${email}`);
      this.logger.log(`📧 Subject: ${subject}`);
      this.logger.log(`📧 Body: ${text}`);
      this.logger.log('='.repeat(50));
      this.logger.log(`🔐 PASSWORD RESET OTP: ${otp}`);
      this.logger.log(`⏰ Valid for: ${ttlMinutes} minutes`);
      this.logger.log('='.repeat(50));
      this.logger.log(
        '✅ PASSWORD RESET EMAIL SENT SUCCESSFULLY (Console Log)',
      );
      this.logger.log('='.repeat(50));
      return;
    }

    // Send real email
    try {
      const mailOptions = {
        from: this.configService.get<string>('email.mailFrom'),
        to: email,
        subject: subject,
        text: text,
        html: html,
      };

      this.logger.log(`📧 Sending password reset email to: ${email}`);
      const result = await this.transporter.sendMail(mailOptions);
      this.logger.log(
        `✅ Password reset email sent successfully. Message ID: ${result.messageId}`,
      );
    } catch (error) {
      this.logger.error(
        `❌ Failed to send password reset email to ${email}:`,
        error,
      );
      throw new Error(`Failed to send email: ${error.message}`);
    }
  }
}
