import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class AddressesService {
  constructor(private readonly prisma: PrismaService) {}

  async getAddresses(userId: string) {
    return this.prisma.address.findMany({
      where: { userId },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async createAddress(userId: string, createAddressDto: CreateAddressDto) {
    const { lat, lng, isDefault, ...addressData } = createAddressDto;

    // Round coordinates to 6 decimal places
    const roundedLat = new Decimal(lat.toFixed(6));
    const roundedLng = new Decimal(lng.toFixed(6));

    return this.prisma.$transaction(async (tx) => {
      // If setting as default, unset other defaults
      if (isDefault) {
        await tx.address.updateMany({
          where: { userId, isDefault: true },
          data: { isDefault: false },
        });
      }

      return tx.address.create({
        data: {
          ...addressData,
          userId,
          lat: roundedLat,
          lng: roundedLng,
          isDefault: isDefault || false,
        },
      });
    });
  }

  async updateAddress(
    userId: string,
    addressId: string,
    updateAddressDto: UpdateAddressDto,
  ) {
    const { lat, lng, isDefault, ...addressData } = updateAddressDto;

    // Verify address belongs to user
    const existingAddress = await this.prisma.address.findFirst({
      where: { id: addressId, userId },
    });

    if (!existingAddress) {
      throw new NotFoundException('Address not found');
    }

    return this.prisma.$transaction(async (tx) => {
      // If setting as default, unset other defaults
      if (isDefault) {
        await tx.address.updateMany({
          where: { userId, isDefault: true },
          data: { isDefault: false },
        });
      }

      const updateData: any = { ...addressData };

      if (lat !== undefined) {
        updateData.lat = new Decimal(lat.toFixed(6));
      }
      if (lng !== undefined) {
        updateData.lng = new Decimal(lng.toFixed(6));
      }
      if (isDefault !== undefined) {
        updateData.isDefault = isDefault;
      }

      return tx.address.update({
        where: { id: addressId },
        data: updateData,
      });
    });
  }

  async deleteAddress(userId: string, addressId: string) {
    // Verify address belongs to user
    const existingAddress = await this.prisma.address.findFirst({
      where: { id: addressId, userId },
    });

    if (!existingAddress) {
      throw new NotFoundException('Address not found');
    }

    // Check if address is used by any future bookings
    const futureBookings = await this.prisma.booking.findFirst({
      where: {
        addressId,
        scheduledAt: {
          gt: new Date(),
        },
      },
    });

    if (futureBookings) {
      throw new ConflictException(
        'Cannot delete address with active future bookings',
      );
    }

    await this.prisma.address.delete({
      where: { id: addressId },
    });
  }
}
