var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
let BooksService = class BooksService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(params) {
        const page = params.page ?? 1;
        const limit = Math.min(params.limit ?? 10, 100);
        const where = {};
        if (params.genreId)
            where.genreId = params.genreId;
        if (params.search) {
            where.OR = [
                { title: { contains: params.search, mode: 'insensitive' } },
                { author: { contains: params.search, mode: 'insensitive' } },
            ];
        }
        const [data, total] = await this.prisma.$transaction([
            this.prisma.book.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { id: 'asc' },
                include: { genre: true },
            }),
            this.prisma.book.count({ where }),
        ]);
        return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
    }
    async findOne(id) {
        const book = await this.prisma.book.findUnique({ where: { id }, include: { genre: true } });
        if (!book)
            throw new NotFoundException(`Book ${id} not found`);
        return book;
    }
    async create(dto) {
        await this.assertGenreExists(dto.genreId);
        const duplicate = await this.prisma.book.findUnique({ where: { isbn: dto.isbn } });
        if (duplicate)
            throw new ConflictException('A book with this ISBN already exists');
        return this.prisma.book.create({ data: dto });
    }
    async update(id, dto) {
        await this.findOne(id);
        if (dto.genreId !== undefined)
            await this.assertGenreExists(dto.genreId);
        if (dto.isbn) {
            const duplicate = await this.prisma.book.findUnique({ where: { isbn: dto.isbn } });
            if (duplicate && duplicate.id !== id) {
                throw new ConflictException('A book with this ISBN already exists');
            }
        }
        return this.prisma.book.update({ where: { id }, data: dto });
    }
    async remove(id) {
        await this.findOne(id);
        return this.prisma.book.delete({ where: { id } });
    }
    async assertGenreExists(genreId) {
        const genre = await this.prisma.genre.findUnique({ where: { id: genreId } });
        if (!genre)
            throw new BadRequestException(`Genre ${genreId} does not exist`);
    }
};
BooksService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], BooksService);
export { BooksService };
//# sourceMappingURL=books.service.js.map