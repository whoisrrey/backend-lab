import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CreatePostDto } from './dto/create-post.dto';
import { FindPostsQueryDto, PostSort } from './dto/find-posts-query.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { Post } from './post.type';

@Injectable()
export class PostsService {
  private readonly posts: Post[] = [];

  create(createPostDto: CreatePostDto): Post {
    const now = new Date();
    const post: Post = {
      id: randomUUID(),
      ...createPostDto,
      createdAt: now,
      updatedAt: now,
    };

    this.posts.push(post);
    return post;
  }

  findAll(query: FindPostsQueryDto = new FindPostsQueryDto()): Post[] {
    const normalizedKeyword = query.keyword?.trim().toLowerCase();
    const filteredPosts = normalizedKeyword
      ? this.posts.filter(
          ({ title, content }) =>
            title.toLowerCase().includes(normalizedKeyword) ||
            content.toLowerCase().includes(normalizedKeyword),
        )
      : [...this.posts];

    return filteredPosts.sort((first, second) => {
      const timeDifference = first.createdAt.getTime() - second.createdAt.getTime();
      const insertionDifference =
        this.posts.indexOf(first) - this.posts.indexOf(second);

      return query.sort === PostSort.OLDEST
        ? timeDifference || insertionDifference
        : -(timeDifference || insertionDifference);
    });
  }

  findOne(id: string): Post {
    const post = this.posts.find((item) => item.id === id);

    if (!post) {
      throw new NotFoundException(`Post with id ${id} was not found`);
    }

    return post;
  }

  update(id: string, updatePostDto: UpdatePostDto): Post {
    const post = this.findOne(id);
    Object.assign(post, updatePostDto, { updatedAt: new Date() });
    return post;
  }

  remove(id: string): void {
    const post = this.findOne(id);
    this.posts.splice(this.posts.indexOf(post), 1);
  }
}
