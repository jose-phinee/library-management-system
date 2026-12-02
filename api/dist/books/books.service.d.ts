import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';
export declare class BooksService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAll(params: {
        genreId?: number;
        search?: string;
        page?: number;
        limit?: number;
    }): Promise<{
        data: ({
            genre: {
                name: string;
                id: number;
            };
        } & {
            id: number;
            genreId: number;
            title: string;
            author: string;
            isbn: string;
            totalCopies: number;
            publishedYear: number | null;
            createdAt: Date;
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(id: number): Promise<{
        genre: {
            name: string;
            id: number;
        };
    } & {
        id: number;
        genreId: number;
        title: string;
        author: string;
        isbn: string;
        totalCopies: number;
        publishedYear: number | null;
        createdAt: Date;
    }>;
    create(dto: CreateBookDto): Promise<{
        id: number;
        genreId: number;
        title: string;
        author: string;
        isbn: string;
        totalCopies: number;
        publishedYear: number | null;
        createdAt: Date;
    }>;
    update(id: number, dto: UpdateBookDto): Promise<{
        id: number;
        genreId: number;
        title: string;
        author: string;
        isbn: string;
        totalCopies: number;
        publishedYear: number | null;
        createdAt: Date;
    }>;
    remove(id: number): Promise<{
        id: number;
        genreId: number;
        title: string;
        author: string;
        isbn: string;
        totalCopies: number;
        publishedYear: number | null;
        createdAt: Date;
    }>;
    private assertGenreExists;
}
