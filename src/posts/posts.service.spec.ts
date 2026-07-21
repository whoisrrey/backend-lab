import { NotFoundException } from '@nestjs/common';
import { PostSort } from './dto/find-posts-query.dto';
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

  it('searches title and content without case sensitivity', () => {
    service.create({ title: 'Learning NestJS', content: 'Modules and providers' });
    service.create({ title: 'Database', content: 'POSTGRESQL fundamentals' });
    service.create({ title: 'Unrelated', content: 'Redis' });

    expect(service.findAll({ keyword: 'nestjs', sort: PostSort.LATEST })).toHaveLength(1);
    expect(service.findAll({ keyword: 'postgresql', sort: PostSort.LATEST })).toHaveLength(1);
  });

  it('sorts posts from latest to oldest by default', () => {
    const first = service.create({ title: 'First', content: 'Content' });
    const second = service.create({ title: 'Second', content: 'Content' });

    expect(service.findAll().map(({ id }) => id)).toEqual([second.id, first.id]);
  });

  it('sorts posts from oldest to latest', () => {
    const first = service.create({ title: 'First', content: 'Content' });
    const second = service.create({ title: 'Second', content: 'Content' });

    expect(
      service.findAll({ sort: PostSort.OLDEST }).map(({ id }) => id),
    ).toEqual([first.id, second.id]);
  });
});
