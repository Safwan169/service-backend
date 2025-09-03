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
import { PricingService } from './pricing.service';
import { BulkUpsertPricingDto } from './dto/bulk-upsert-pricing.dto';

@ApiTags('pricing')
@ApiBearerAuth()
@Controller('me/pro/pricing')
@UseGuards(JwtAccessGuard)
export class PricingController {
  constructor(private readonly pricingService: PricingService) {}

  @Get()
  @ApiOperation({ summary: 'Get professional pricing' })
  @ApiResponse({
    status: 200,
    description: 'Pricing retrieved successfully',
  })
  async getPricing(@CurrentUser() user: User) {
    return this.pricingService.getPricing(user.id);
  }

  @Put()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Bulk upsert professional pricing' })
  @ApiResponse({
    status: 200,
    description: 'Pricing updated successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data',
  })
  async upsertPricing(
    @CurrentUser() user: User,
    @Body() bulkUpsertPricingDto: BulkUpsertPricingDto,
  ) {
    return this.pricingService.upsertPricing(user.id, bulkUpsertPricingDto);
  }
}
