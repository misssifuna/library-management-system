
import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import { BorrowRequestsService } from './borrow-requests.service';
import { PrismaService } from '../prisma/prisma.service';

describe('BorrowRequestsService', () => {
  let service: BorrowRequestsService;

  const transactionMock = {
    borrowRequest: {
      create: jest.fn(),
      updateMany: jest.fn(),
      findUnique: jest.fn(),
    },
  };

  const prismaMock = {
    book: {
      findMany: jest.fn(),
    },
    borrowRequest: {
      findUnique: jest.fn(),
      update: jest.fn(),
      findMany: jest.fn(),
    },
    $transaction: jest.fn((callback) => callback(transactionMock)),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BorrowRequestsService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    service = module.get<BorrowRequestsService>(BorrowRequestsService);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create separate requests for multiple valid books', async () => {
    prismaMock.book.findMany.mockResolvedValue([
      { id: 1 },
      { id: 2 },
    ]);

    transactionMock.borrowRequest.create
      .mockResolvedValueOnce({ id: 10, bookId: 1 })
      .mockResolvedValueOnce({ id: 11, bookId: 2 });

    const result = await service.create(5, {
      bookIds: [1, 2],
    });

    expect(result).toHaveLength(2);
    expect(transactionMock.borrowRequest.create).toHaveBeenCalledTimes(2);
  });

  it('should reject requests containing nonexistent book IDs', async () => {
    prismaMock.book.findMany.mockResolvedValue([{ id: 1 }]);

    await expect(
      service.create(5, { bookIds: [1, 99] }),
    ).rejects.toThrow(NotFoundException);

    expect(prismaMock.$transaction).not.toHaveBeenCalled();
  });

  it('should require a due date when approving a request', async () => {
    prismaMock.borrowRequest.findUnique.mockResolvedValue({
      id: 1,
      status: 'PENDING',
    });

    await expect(
      service.updateStatus(1, { status: 'APPROVED' }),
    ).rejects.toThrow(BadRequestException);

    expect(prismaMock.borrowRequest.update).not.toHaveBeenCalled();
  });

  it('should reject a due date that is not in the future', async () => {
    prismaMock.borrowRequest.findUnique.mockResolvedValue({
      id: 1,
      status: 'PENDING',
    });

    await expect(
      service.updateStatus(1, {
        status: 'APPROVED',
        dueDate: '2020-01-01T00:00:00.000Z',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('should prevent processing a request that is no longer pending', async () => {
    prismaMock.borrowRequest.findUnique.mockResolvedValue({
      id: 1,
      status: 'APPROVED',
    });

    await expect(
      service.updateStatus(1, {
        status: 'REJECTED',
      }),
    ).rejects.toThrow(ConflictException);

    expect(prismaMock.borrowRequest.update).not.toHaveBeenCalled();
  });

  it('should calculate a fine and mark an approved book as returned', async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-12-04T12:00:00.000Z'));

    const request = {
      id: 1,
      status: 'APPROVED',
      dueDate: new Date('2026-12-01T12:00:00.000Z'),
    };

    const returnedRequest = {
      ...request,
      status: 'RETURNED',
      fineAmount: 30,
    };

    prismaMock.borrowRequest.findUnique.mockResolvedValue(request);
    transactionMock.borrowRequest.updateMany.mockResolvedValue({
      count: 1,
    });
    transactionMock.borrowRequest.findUnique.mockResolvedValue(
      returnedRequest,
    );

    const result = await service.markReturned(1);

    expect(result).toEqual(returnedRequest);
    expect(transactionMock.borrowRequest.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          id: 1,
          status: {
            in: ['APPROVED', 'BORROWED'],
          },
        },
        data: expect.objectContaining({
          status: 'RETURNED',
          fineAmount: 30,
        }),
      }),
    );
  });

  it('should reject returning a book without a due date', async () => {
    prismaMock.borrowRequest.findUnique.mockResolvedValue({
      id: 1,
      status: 'APPROVED',
      dueDate: null,
    });

    await expect(service.markReturned(1)).rejects.toThrow(
      BadRequestException,
    );

    expect(prismaMock.$transaction).not.toHaveBeenCalled();
  });

  it('should prevent returning a book that is already returned', async () => {
    prismaMock.borrowRequest.findUnique.mockResolvedValue({
      id: 1,
      status: 'RETURNED',
      dueDate: new Date('2026-12-01T12:00:00.000Z'),
    });

    await expect(service.markReturned(1)).rejects.toThrow(
      ConflictException,
    );

    expect(prismaMock.$transaction).not.toHaveBeenCalled();
  });
});
