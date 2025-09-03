import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { ProfileController } from './profile.controller';
import { ProfileService } from './profile.service';
import { AddressesController } from './addresses/addresses.controller';
import { AddressesService } from './addresses/addresses.service';
import { ProfessionalController } from './professional/professional.controller';
import { ProfessionalService } from './professional/professional.service';
import { DocumentsController } from './documents/documents.controller';
import { DocumentsService } from './documents/documents.service';
import { SkillsController } from './skills/skills.controller';
import { SkillsService } from './skills/skills.service';
import { AvailabilityController } from './availability/availability.controller';
import { AvailabilityService } from './availability/availability.service';
import { PricingController } from './pricing/pricing.controller';
import { PricingService } from './pricing/pricing.service';

@Module({
  imports: [DatabaseModule],
  controllers: [
    ProfileController,
    AddressesController,
    ProfessionalController,
    DocumentsController,
    SkillsController,
    AvailabilityController,
    PricingController,
  ],
  providers: [
    ProfileService,
    AddressesService,
    ProfessionalService,
    DocumentsService,
    SkillsService,
    AvailabilityService,
    PricingService,
  ],
  exports: [ProfileService],
})
export class ProfileModule {}
