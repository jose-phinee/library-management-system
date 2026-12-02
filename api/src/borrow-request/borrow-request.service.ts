import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto.js';
import { calculateFine } from './fine-calculator.js';

const LOAN_PERIOD_DAYS = 14;
const FINE_RATE_PER_DAY = 10; // shillings per started day late
const MS_PER_DAY = 24 * 60 * 60 * 1000;

const ALL_STATUSES: BorrowStatus[] = ['PENDING', 'APPROVED', 'REJECTED', 'BORROWED', 'RETURNED'];

const TRANSITIONS: Record<BorrowStatus, BorrowStatus[]> = {
  PENDING: ['APPROVED', 'REJECTED'],
  APPROVED: ['BORROWED', 'REJECTED'],
  BORROWED: ['RETURNED'],
  REJECTED: [],
  RETURNED: [],
};

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const books = await this.prisma.book.findMany({
      where: { id: { in: dto.bookIds } },
      select: { id: true },
    });
    if (books.length !== dto.bookIds.length) {
      throw new NotFoundException('One or more books do not exist');
    }

    const open = await this.prisma.borrowRequest.findMany({
      where: {
        userId,
        bookId: { in: dto.bookIds },
        status: { in: ['PENDING', 'APPROVED', 'BORROWED'] },
      },
      select: { bookId: true },
    });
    if (open.length > 0) {
      const ids = open.map((r) => r.bookId).join(', ');
      throw new ConflictException(`You already have an open request for book(s): ${ids}`);
    }

    return this.prisma.$transaction(
      dto.bookIds.map((bookId) =>
        this.prisma.borrowRequest.create({
          data: { userId, bookId },
          include: { book: true },
        }),
      ),
    );
  }

  findMine(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: { book: true },
      orderBy: { requestedAt: 'desc' },
    });
  }

  findAll(status?: string) {
    if (status && !ALL_STATUSES.includes(status as BorrowStatus)) {
      throw new BadRequestException(`status must be one of: ${ALL_STATUSES.join(', ')}`);
    }
    return this.prisma.borrowRequest.findMany({
      where: status ? { status: status as BorrowStatus } : {},
      include: {
        book: true,
        user: { select: { id: true, email: true, name: true } },
      },
      orderBy: { requestedAt: 'desc' },
    });
  }

  async update(id: number, dto: UpdateBorrowRequestDto) {
    const request = await this.prisma.borrowRequest.findUnique({ where: { id } });
    if (!request) throw new NotFoundException(`Borrow request ${id} not found`);

    if (!TRANSITIONS[request.status].includes(dto.status)) {
      throw new BadRequestException(
        `Cannot change a ${request.status} request to ${dto.status}`,
      );
    }

    const data: { status: BorrowStatus; dueDate?: Date; returnedAt?: Date; fineAmount?: number } = {
      status: dto.status,
    };

    if (dto.status === 'BORROWED') {
      data.dueDate = new Date(Date.now() + LOAN_PERIOD_DAYS * MS_PER_DAY);
    }

    if (dto.status === 'RETURNED') {
      const returnedAt = new Date();
      data.returnedAt = returnedAt;
      data.fineAmount = request.dueDate
        ? calculateFine(request.dueDate, returnedAt, FINE_RATE_PER_DAY)
        : 0;
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data,
      include: {
        book: true,
        user: { select: { id: true, email: true, name: true } },
      },
    });
  }
}