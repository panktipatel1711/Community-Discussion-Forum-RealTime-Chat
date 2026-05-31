import { IsString, MinLength, IsUUID, IsEnum } from 'class-validator';

export class CreatePostDto {
  @IsString()
  @MinLength(5)
  title!: string;

  @IsString()
  @MinLength(10)
  content!: string;

  @IsString()
  categoryId!: string;
}

export class VoteDto {
  @IsEnum(['UP', 'DOWN'])
  type!: 'UP' | 'DOWN';
} 
