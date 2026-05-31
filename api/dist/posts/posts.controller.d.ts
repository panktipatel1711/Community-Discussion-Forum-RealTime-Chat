import { PrismaService } from '../prisma.service';
import { CreatePostDto, VoteDto } from './dto/post.dto';
export declare class PostsController {
    private prisma;
    constructor(prisma: PrismaService);
    list(page?: number, limit?: number): Promise<{
        data: ({
            category: {
                id: string;
                name: string;
                slug: string;
            };
            author: {
                username: string;
            };
        } & {
            id: string;
            createdAt: Date;
            title: string;
            content: string;
            categoryId: string;
            slug: string;
            score: number;
            authorId: string;
            updatedAt: Date;
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
            pages: number;
        };
    }>;
    create(req: any, dto: CreatePostDto): Promise<{
        id: string;
        createdAt: Date;
        title: string;
        content: string;
        categoryId: string;
        slug: string;
        score: number;
        authorId: string;
        updatedAt: Date;
    }>;
    vote(req: any, id: string, dto: VoteDto): Promise<{
        id: string;
        createdAt: Date;
        title: string;
        content: string;
        categoryId: string;
        slug: string;
        score: number;
        authorId: string;
        updatedAt: Date;
    }>;
}
