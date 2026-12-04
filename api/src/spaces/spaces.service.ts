import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateSpaceDto } from './dto/create-space.dto';
import { UpdateSpaceDto } from './dto/update-space.dto';

@Injectable()
export class SpacesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateSpaceDto) {
    const existingSpace = await this.prisma.space.findUnique({
      where: { name: dto.name },
    });

    if (existingSpace) {
      throw new ConflictException(
        'A space with this name already exists.',
      );
    }

    return this.prisma.space.create({
      data: {
        name: dto.name,
        description: dto.description,
        capacity: dto.capacity,
      },
    });
  }

  async findAll() {
    return this.prisma.space.findMany({
      orderBy: {
        name: 'asc',
      },
    });
  }

  async update(id: number, dto: UpdateSpaceDto) {
    const space = await this.prisma.space.findUnique({
      where: { id },
    });

    if (!space) {
      throw new NotFoundException(
        `Space with ID ${id} not found.`,
      );
    }

    if (dto.name && dto.name !== space.name) {
      const existingSpace = await this.prisma.space.findUnique({
        where: { name: dto.name },
      });

      if (existingSpace) {
        throw new ConflictException(
          'A space with this name already exists.',
        );
      }
    }

    return this.prisma.space.update({
      where: { id },
      data: dto,
    });
  }
}
