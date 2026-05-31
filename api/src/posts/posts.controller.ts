import { Controller, Get, Post, Body, Query, UseGuards, Req, Param, ParseIntPipe } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreatePostDto, VoteDto } from './dto/post.dto';

@Controller('posts')
export class PostsController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async list(@Query('page', ParseIntPipe) page = 1, @Query('limit', ParseIntPipe) limit = 10) {
    const skip = (page - 1) * limit;
    const [data, total] = await this.prisma.$transaction([
      this.prisma.post.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { author: { select: { username: true } }, category: true }
      }),
      this.prisma.post.count()
    ]);
    return { data, meta: { total, page, limit, pages: Math.ceil(total / limit) } };
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Req() req: any, @Body() dto: CreatePostDto) {
    const slug = dto.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();
    return this.prisma.post.create({
      data: {
        title: dto.title,
        content: dto.content,
        slug,
        authorId: req.user.id,
        categoryId: dto.categoryId
      }
    });
  }

  @Post(':id/vote')
  @UseGuards(JwtAuthGuard)
  async vote(@Req() req: any, @Param('id') id: string, @Body() dto: VoteDto) {
    const userId = req.user.id;
    
    await this.prisma.vote.upsert({
      where: { userId_postId: { userId, postId: id } },
      update: { type: dto.type },
      create: { userId, postId: id, type: dto.type }
    });

    const upvotes = await this.prisma.vote.count({ where: { postId: id, type: 'UP' } });
    const downvotes = await this.prisma.vote.count({ where: { postId: id, type: 'DOWN' } });
    const newScore = upvotes - downvotes;

    return this.prisma.post.update({
      where: { id },
      data: { score: newScore }
    });
  }
} 
