import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';

import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { calculateFine } from './fine-calculator';

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const books = await this.prisma.book.findMany({
      where: {
        id: { in: dto.bookIds },
      },
      select: {
        id: true,
      },
    });

    if (books.length !== dto.bookIds.length) {
      const foundIds = new Set(books.map((book) => book.id));
      const missingIds = dto.bookIds.filter((id) => !foundIds.has(id));

      throw new NotFoundException(
        `The following book IDs do not exist: ${missingIds.join(', ')}`,
      );
    }

    return this.prisma.$transaction(async (transaction) => {
      return Promise.all(
        dto.bookIds.map((bookId) =>
          transaction.borrowRequest.create({
            data: {
              userId,
              bookId,
            },
            include: {
              book: true,
            },
          }),
        ),
      );
    });
  }
  async findAll() {
    return this.prisma.borrowRequest.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        book: true,
      },
      orderBy: {
        requestedAt: 'desc',
      },
    });
  }

  async updateStatus(
    id: number,
    dto: UpdateBorrowRequestDto,
  ) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });

    if (!request) {
      throw new NotFoundException(
        `Borrow request with ID ${id} not found.`,
      );
    }

    if (request.status !== 'PENDING') {
      throw new ConflictException(
        'Only pending borrow requests can be approved or rejected.',
      );
    }

    if (dto.status === 'APPROVED' && !dto.dueDate) {
      throw new BadRequestException(
        'A due date is required when approving a borrow request.',
      );
    }

    if (dto.status === 'REJECTED' && dto.dueDate) {
      throw new BadRequestException(
        'A due date must not be supplied when rejecting a borrow request.',
      );
    }
    
    const dueDate = dto.dueDate
      ? new Date(dto.dueDate)
      : undefined;

    if (dueDate && dueDate <= new Date()) {
      throw new BadRequestException(
        'The due date must be in the future.',
      );
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data: {
        status: dto.status,
        ...(dueDate ? {
          dueDate,
          borrowedAt: new Date(),
        } : {}),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        book: true,
      },
    });
  }
  async markReturned(id: number) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });

    if (!request) {
      throw new NotFoundException(
        `Borrow request with ID ${id} not found.`,
      );
    }

    if (!['APPROVED', 'BORROWED'].includes(request.status)) {
      throw new ConflictException(
        'Only approved or borrowed books can be marked as returned.',
      );
    }

    if (!request.dueDate) {
      throw new BadRequestException(
        'This borrow request has no due date.',
      );
    }

    const returnDate = new Date();

    const fineAmount = calculateFine(
      request.dueDate,
      returnDate,
    );

    return this.prisma.$transaction(async (transaction) => {
      const result = await transaction.borrowRequest.updateMany({
        where: {
          id,
          status: {
            in: ['APPROVED', 'BORROWED'],
          },
        },
        data: {
          status: 'RETURNED',
          returnedAt: returnDate,
          fineAmount,
        },
      });

      if (result.count === 0) {
        throw new ConflictException(
          'This borrow request has already been processed.',
        );
      }

      return transaction.borrowRequest.findUnique({
        where: { id },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          book: true,
        },
      });
    });
  }
}
