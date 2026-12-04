import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBookingDto) {
    // 1. Ensure the end time is later than the start time.
    if (dto.endTime <= dto.startTime) {
      throw new BadRequestException(
        'The end time must be later than the start time.',
      );
    }

    // 2. Check that the requested space exists and is active.
    const space = await this.prisma.space.findUnique({
      where: { id: dto.spaceId },
    });

    if (!space || !space.isActive) {
      throw new NotFoundException(
        'The requested space does not exist or is inactive.',
      );
    }

    // 3. Normalize the date to midnight.
    const [year, month, day] = dto.date.split('-').map(Number);

    const bookingDate = new Date(Date.UTC(year, month - 1, day));

    if (
      bookingDate.getUTCFullYear() !== year ||
      bookingDate.getUTCMonth() !== month - 1 ||
      bookingDate.getUTCDate() !== day
    ) {
      throw new BadRequestException('Invalid booking date.');
    }

    const now = new Date();

    const today = new Date(
      Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate(),
      ),
    );

    if (bookingDate < today) {
      throw new BadRequestException('Booking date cannot be in the past.');
    }

    // 4. Look for an overlapping confirmed booking.
    const conflict = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        date: bookingDate,
        status: 'CONFIRMED',
        startTime: {
          lt: dto.endTime,
        },
        endTime: {
          gt: dto.startTime,
        },
      },
    });

    if (conflict) {
      throw new ConflictException(
        'This space is already booked during the requested time.',
      );
    }

    // 5. Create the booking as pending.
    return this.prisma.booking.create({
      data: {
        userId,
        spaceId: dto.spaceId,
        date: bookingDate,
        startTime: dto.startTime,
        endTime: dto.endTime,
      },
      include: {
        space: true,
      },
    });
  }

  async findAll() {
    return this.prisma.booking.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        space: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
  async updateStatus(id: number, dto: UpdateBookingDto) {
    try {
      return await this.prisma.$transaction(
        async (tx) => {
          const booking = await tx.booking.findUnique({
            where: { id },
          });

          if (!booking) {
            throw new NotFoundException(
              `Booking with ID ${id} not found.`,
            );
          }

          if (booking.status !== 'PENDING') {
            throw new ConflictException(
              'Only pending bookings can be confirmed or cancelled.',
            );
          }

          if (dto.status === 'CONFIRMED') {
            const conflict = await tx.booking.findFirst({
              where: {
                id: { not: id },
                spaceId: booking.spaceId,
                date: booking.date,
                status: 'CONFIRMED',
                startTime: { lt: booking.endTime },
                endTime: { gt: booking.startTime },
              },
            });

            if (conflict) {
              throw new ConflictException(
                'Cannot confirm this booking because another confirmed booking overlaps with it.',
              );
            }
          }

          const result = await tx.booking.updateMany({
            where: {
              id,
              status: 'PENDING',
            },
            data: {
              status: dto.status,
            },
          });

          if (result.count === 0) {
            throw new ConflictException(
              'This booking has already been processed.',
            );
          }

          return tx.booking.findUnique({
            where: { id },
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
              space: true,
            },
          });
        },
        {
          isolationLevel: 'Serializable',
        },
      );
    } catch (error) {
      const prismaError = error as { code?: string };

      if (prismaError.code === 'P2034') {
        throw new ConflictException(
          'This booking conflicts with another booking being processed. Please try again.',
        );
      }

      throw error;
    }
  }
}
