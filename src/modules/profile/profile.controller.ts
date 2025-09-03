import {
  Controller,
  Get,
  Put,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAccessGuard } from '../../modules/auth/guards/jwt-access.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '@prisma/client';
import { ProfileService } from './profile.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

@ApiTags('profile')
@ApiBearerAuth()
@Controller('me')
@UseGuards(JwtAccessGuard)
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get()
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({
    status: 200,
    description: 'User profile retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        role: { type: 'string', enum: ['customer', 'provider', 'admin'] },
        phone: { type: 'string' },
        email: { type: 'string', nullable: true },
        fullName: { type: 'string' },
        gender: {
          type: 'string',
          enum: ['male', 'female', 'other'],
          nullable: true,
        },
        dob: { type: 'string', format: 'date', nullable: true },
        avatarUrl: { type: 'string', nullable: true },
        isVerified: { type: 'boolean' },
      },
    },
  })
  async getMe(@CurrentUser() user: User) {
    return this.profileService.getMe(user.id);
  }

  @Put()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update user profile' })
  @ApiResponse({
    status: 200,
    description: 'Profile updated successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data',
  })
  async updateMe(
    @CurrentUser() user: User,
    @Body() updateProfileDto: UpdateProfileDto,
  ) {
    return this.profileService.updateMe(user.id, updateProfileDto);
  }
}
