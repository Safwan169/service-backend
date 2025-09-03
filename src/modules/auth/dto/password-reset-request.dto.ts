import { IsEmail, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class PasswordResetRequestDto {
  @ApiProperty({
    example: 'john@example.com',
    description: 'Email address to send password reset OTP to',
  })
  @IsEmail()
  @IsNotEmpty()
  email: string;
}
