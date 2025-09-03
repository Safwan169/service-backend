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
import { JwtAccessGuard } from '../../../modules/auth/guards/jwt-access.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { User } from '@prisma/client';
import { AvailabilityService } from './availability.service';
import { SetAvailabilityDto } from './dto/set-availability.dto';

@ApiTags('availability')
@ApiBearerAuth()
@Controller('me/pro/availability')
@UseGuards(JwtAccessGuard)
export class AvailabilityController {
  constructor(private readonly availabilityService: AvailabilityService) {}

  @Get()
  @ApiOperation({ summary: 'Get professional availability' })
  @ApiResponse({
    status: 200,
    description: 'Availability retrieved successfully',
  })
  async getAvailability(@CurrentUser() user: User) {
    return this.availabilityService.getAvailability(user.id);
  }

  @Put()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Set professional availability' })
  @ApiResponse({
    status: 200,
    description: 'Availability updated successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data',
  })
  async setAvailability(
    @CurrentUser() user: User,
    @Body() setAvailabilityDto: SetAvailabilityDto,
  ) {
    return this.availabilityService.setAvailability(
      user.id,
      setAvailabilityDto,
    );
  }
}
