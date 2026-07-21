import { NotFoundException } from '@nestjs/common';
import { PostsService } from './posts.service';

describe('PostsService', () => {
  let service: PostsService;

  beforeEach(() => {
    service = new PostsService();
  });

  it('creates and returns a post', () => {
    const post = service.create({ title: 'Hello', content: 'NestJS' });

    expect(post.id).toBeDefined();
    expect(post.title).toBe('Hello');
    expect(service.findAll()).toHaveLength(1);
  });

  it('updates an existing post', () => {
    const post = service.create({ title: 'Before', content: 'Content' });

    const updated = service.update(post.id, { title: 'After' });

    expect(updated.title).toBe('After');
    expect(updated.content).toBe('Content');
  });

  it('removes an existing post', () => {
    const post = service.create({ title: 'Delete me', content: 'Content' });

    service.remove(post.id);

    expect(service.findAll()).toHaveLength(0);
  });

  it('throws when the post does not exist', () => {
    expect(() => service.findOne('missing-id')).toThrow(NotFoundException);
  });
});
