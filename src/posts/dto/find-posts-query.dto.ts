import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';

export enum PostSort {
  LATEST = 'latest',
  OLDEST = 'oldest',
}

export class FindPostsQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  keyword?: string;

  @IsOptional()
  @IsEnum(PostSort)
  sort: PostSort = PostSort.LATEST;
}
