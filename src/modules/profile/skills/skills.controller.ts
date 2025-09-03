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
import { SkillsService } from './skills.service';
import { UpsertSkillsDto } from './dto/upsert-skills.dto';

@ApiTags('skills')
@ApiBearerAuth()
@Controller('me/pro/skills')
@UseGuards(JwtAccessGuard)
export class SkillsController {
  constructor(private readonly skillsService: SkillsService) {}

  @Get()
  @ApiOperation({ summary: 'Get professional skills' })
  @ApiResponse({
    status: 200,
    description: 'Skills retrieved successfully',
  })
  async getSkills(@CurrentUser() user: User) {
    return this.skillsService.getSkills(user.id);
  }

  @Put()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Bulk upsert professional skills' })
  @ApiResponse({
    status: 200,
    description: 'Skills updated successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data',
  })
  async upsertSkills(
    @CurrentUser() user: User,
    @Body() upsertSkillsDto: UpsertSkillsDto,
  ) {
    return this.skillsService.upsertSkills(user.id, upsertSkillsDto);
  }
}
