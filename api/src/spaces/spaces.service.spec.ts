import { Test, TestingModule } from '@nestjs/testing';
import {
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import { SpacesService } from './spaces.service';
import { PrismaService } from '../prisma/prisma.service';

describe('SpacesService', () => {
  let service: SpacesService;

  const prismaMock = {
    space: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SpacesService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    service = module.get<SpacesService>(SpacesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create a new space', async () => {
    const dto = {
      name: 'Conference Room A',
      description: 'Main meeting room',
      capacity: 20,
    };

    prismaMock.space.findUnique.mockResolvedValue(null);
    prismaMock.space.create.mockResolvedValue({
      id: 1,
      ...dto,
    });

    const result = await service.create(dto);

    expect(result.name).toBe(dto.name);
    expect(prismaMock.space.create).toHaveBeenCalled();
  });

  it('should reject duplicate space names', async () => {
    prismaMock.space.findUnique.mockResolvedValue({
      id: 1,
      name: 'Conference Room A',
    });

    await expect(
      service.create({ name: 'Conference Room A' }),
    ).rejects.toThrow(ConflictException);

    expect(prismaMock.space.create).not.toHaveBeenCalled();
  });

  it('should return all spaces', async () => {
    const spaces = [
      { id: 1, name: 'Conference Room A' },
      { id: 2, name: 'Study Room B' },
    ];

    prismaMock.space.findMany.mockResolvedValue(spaces);

    await expect(service.findAll()).resolves.toEqual(spaces);
  });

  it('should update an existing space', async () => {
    prismaMock.space.findUnique
      .mockResolvedValueOnce({
        id: 1,
        name: 'Conference Room A',
      })
      .mockResolvedValueOnce(null);

    prismaMock.space.update.mockResolvedValue({
      id: 1,
      name: 'Conference Room B',
    });

    const result = await service.update(1, {
      name: 'Conference Room B',
    });

    expect(result.name).toBe('Conference Room B');
    expect(prismaMock.space.update).toHaveBeenCalled();
  });

  it('should reject updates to nonexistent spaces', async () => {
    prismaMock.space.findUnique.mockResolvedValue(null);

    await expect(
      service.update(99, { name: 'New Room' }),
    ).rejects.toThrow(NotFoundException);

    expect(prismaMock.space.update).not.toHaveBeenCalled();
  });

  it('should reject renaming a space to an existing name', async () => {
    prismaMock.space.findUnique
      .mockResolvedValueOnce({
        id: 1,
        name: 'Room A',
      })
      .mockResolvedValueOnce({
        id: 2,
        name: 'Room B',
      });

    await expect(
      service.update(1, { name: 'Room B' }),
    ).rejects.toThrow(ConflictException);

    expect(prismaMock.space.update).not.toHaveBeenCalled();
  });

  it('should allow a space to be deactivated', async () => {
    prismaMock.space.findUnique.mockResolvedValue({
      id: 1,
      name: 'Conference Room A',
      isActive: true,
    });

    prismaMock.space.update.mockResolvedValue({
      id: 1,
      name: 'Conference Room A',
      isActive: false,
    });

    const result = await service.update(1, {
      isActive: false,
    });

    expect(result.isActive).toBe(false);
  });
});
