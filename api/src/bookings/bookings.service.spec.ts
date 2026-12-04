import { Test, TestingModule } from '@nestjs/testing';
import {
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { BookingsService } from './bookings.service';
import { PrismaService } from '../prisma/prisma.service';

describe('BookingsService', () => {
  let service: BookingsService;

  const prismaMock: any = {
    $transaction: jest.fn(),
    space: {
      findUnique: jest.fn(),
    },
    booking: {
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      findMany: jest.fn(),
      updateMany: jest.fn(),
    },
  };

  prismaMock.$transaction.mockImplementation(
    (callback: (tx: any) => unknown) => callback(prismaMock),
  );

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookingsService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    service = module.get<BookingsService>(BookingsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create a pending booking when no conflict exists', async () => {
    const dto = {
      spaceId: 1,
      date: '2026-12-10',
      startTime: '09:00',
      endTime: '10:00',
    };

    const createdBooking = {
      id: 1,
      userId: 5,
      spaceId: 1,
      status: 'PENDING',
    };

    prismaMock.space.findUnique.mockResolvedValue({
      id: 1,
      isActive: true,
    });

    prismaMock.booking.findFirst.mockResolvedValue(null);
    prismaMock.booking.create.mockResolvedValue(createdBooking);

    const result = await service.create(5, dto);

    expect(result).toEqual(createdBooking);

    expect(prismaMock.booking.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          userId: 5,
          spaceId: 1,
          startTime: '09:00',
          endTime: '10:00',
        }),
      }),
    );
  });

  it('should reject an impossible calendar date', async () => {
    prismaMock.space.findUnique.mockResolvedValue({
      id: 1,
      isActive: true,
    });

    await expect(
      service.create(5, {
        spaceId: 1,
        date: '2026-02-30',
        startTime: '09:00',
        endTime: '10:00',
      }),
    ).rejects.toThrow(BadRequestException);

    expect(prismaMock.booking.create).not.toHaveBeenCalled();
  });

  it('should reject a booking for a past date', async () => {
    prismaMock.space.findUnique.mockResolvedValue({
      id: 1,
      isActive: true,
    });

    const yesterday = new Date();
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);

    const pastDate = [
      yesterday.getUTCFullYear(),
      String(yesterday.getUTCMonth() + 1).padStart(2, '0'),
      String(yesterday.getUTCDate()).padStart(2, '0'),
    ].join('-');

    await expect(
      service.create(5, {
        spaceId: 1,
        date: pastDate,
        startTime: '09:00',
        endTime: '10:00',
      }),
    ).rejects.toThrow(BadRequestException);

    expect(prismaMock.booking.create).not.toHaveBeenCalled();
  });

  it('should reject a booking that overlaps a confirmed booking', async () => {
    const dto = {
      spaceId: 1,
      date: '2026-12-10',
      startTime: '09:30',
      endTime: '10:30',
    };

    prismaMock.space.findUnique.mockResolvedValue({
      id: 1,
      isActive: true,
    });

    prismaMock.booking.findFirst.mockResolvedValue({
      id: 2,
      status: 'CONFIRMED',
    });

    await expect(service.create(5, dto)).rejects.toThrow(
      ConflictException,
    );

    expect(prismaMock.booking.create).not.toHaveBeenCalled();
  });

  it('should reject confirmation when another confirmed booking overlaps', async () => {
    prismaMock.booking.findUnique.mockResolvedValue({
      id: 1,
      spaceId: 1,
      date: new Date('2026-12-10T00:00:00.000Z'),
      startTime: '09:00',
      endTime: '10:00',
      status: 'PENDING',
    });

    prismaMock.booking.findFirst.mockResolvedValue({
      id: 2,
      status: 'CONFIRMED',
    });

    await expect(
      service.updateStatus(1, { status: 'CONFIRMED' }),
    ).rejects.toThrow(ConflictException);

    expect(prismaMock.booking.updateMany).not.toHaveBeenCalled();
  });

  it('should convert a serialization failure into a conflict response', async () => {
    const serializationError = Object.assign(
      new Error('Transaction failed'),
      { code: 'P2034' },
    );

    prismaMock.$transaction.mockRejectedValueOnce(serializationError);

    await expect(
      service.updateStatus(1, { status: 'CONFIRMED' }),
    ).rejects.toThrow(ConflictException);
  });
});
