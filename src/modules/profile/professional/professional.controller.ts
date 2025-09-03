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
import { ProfessionalService } from './professional.service';
import { UpsertProfessionalDto } from './dto/upsert-professional.dto';

@ApiTags('professional')
@ApiBearerAuth()
@Controller('me/pro')
@UseGuards(JwtAccessGuard)
export class ProfessionalController {
  constructor(private readonly professionalService: ProfessionalService) {}

  @Get()
  @ApiOperation({
    summary: 'Get professional profile with skills, availability, and pricing',
  })
  @ApiResponse({
    status: 200,
    description: 'Professional profile retrieved successfully',
  })
  async getProfessionalProfile(@CurrentUser() user: User) {
    return this.professionalService.getProfessionalProfile(user.id);
  }

  @Put()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Create or update professional profile' })
  @ApiResponse({
    status: 200,
    description: 'Professional profile updated successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data',
  })
  async upsertProfessionalProfile(
    @CurrentUser() user: User,
    @Body() upsertProfessionalDto: UpsertProfessionalDto,
  ) {
    return this.professionalService.upsertProfessionalProfile(
      user.id,
      upsertProfessionalDto,
    );
  }
}
