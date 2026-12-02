import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  findSpaces() {
    return this.prisma.space.findMany({ orderBy: { name: 'asc' } });
  }

  async create(userId: number, dto: CreateBookingDto) {
    const start = new Date(dto.startTime);
    const end = new Date(dto.endTime);

    if (end <= start) {
      throw new BadRequestException('The end time must be after the start time');
    }
    if (start < new Date()) {
      throw new BadRequestException('The booking cannot start in the past');
    }

    const space = await this.prisma.space.findUnique({ where: { id: dto.spaceId } });
    if (!space) throw new NotFoundException(`Space ${dto.spaceId} not found`);

    // Two time ranges overlap when each one starts before the other ends.
    const conflict = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        status: 'CONFIRMED',
        startTime: { lt: end },
        endTime: { gt: start },
      },
    });
    if (conflict) {
      throw new ConflictException('This space is already booked for part of that time');
    }

    return this.prisma.booking.create({
      data: { userId, spaceId: dto.spaceId, startTime: start, endTime: end },
      include: { space: true },
    });
  }

  findMine(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: { space: true },
      orderBy: { startTime: 'asc' },
    });
  }

  findAll() {
    return this.prisma.booking.findMany({
      include: {
        space: true,
        user: { select: { id: true, email: true, name: true } },
      },
      orderBy: { startTime: 'asc' },
    });
  }
}