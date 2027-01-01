jest.mock('../../config/database', () => ({
  __esModule: true,
  default: {
    teamMember: { findMany: jest.fn() },
    blogPost: { findMany: jest.fn(), update: jest.fn() },
    activityLog: { create: jest.fn() },
  },
}));

jest.mock('../../services/CacheService', () => ({
  cacheService: { clear: jest.fn() },
}));

const prisma = require('../../config/database').default;
const { cacheService } = require('../../services/CacheService');
const { syncBlogAuthorsFromTeam } = require('../../services/AdminContentService');

describe('syncBlogAuthorsFromTeam', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('keeps a matching team name and assigns the rest from the team list', async () => {
    prisma.teamMember.findMany.mockResolvedValueOnce([
      { name: 'Dozer Napitupulu' },
      { name: 'Tim DN Tech' },
    ]);
    prisma.blogPost.findMany.mockResolvedValueOnce([
      { id: 'p1', authorName: null, author: { name: 'Dozer Napitupulu' } },
      { id: 'p2', authorName: null, author: { name: 'Administrator' } },
    ]);
    prisma.blogPost.update.mockResolvedValue({});

    const result = await syncBlogAuthorsFromTeam('user_1', '127.0.0.1');

    expect(prisma.blogPost.update).toHaveBeenNthCalledWith(1, {
      where: { id: 'p1' },
      data: { authorName: 'Dozer Napitupulu' },
    });
    expect(prisma.blogPost.update).toHaveBeenNthCalledWith(2, {
      where: { id: 'p2' },
      data: { authorName: 'Tim DN Tech' },
    });
    expect(result).toEqual({
      updated: 2,
      total: 2,
      authors: ['Dozer Napitupulu', 'Tim DN Tech'],
    });
    expect(cacheService.clear).toHaveBeenCalledTimes(1);
  });

  it('uses Tim DN Tech when no active team member exists', async () => {
    prisma.teamMember.findMany.mockResolvedValueOnce([]);
    prisma.blogPost.findMany.mockResolvedValueOnce([
      { id: 'p1', authorName: null, author: { name: 'Administrator' } },
    ]);
    prisma.blogPost.update.mockResolvedValue({});

    const result = await syncBlogAuthorsFromTeam('user_1');

    expect(prisma.blogPost.update).toHaveBeenCalledWith({
      where: { id: 'p1' },
      data: { authorName: 'Tim DN Tech' },
    });
    expect(result.authors).toEqual(['Tim DN Tech']);
  });
});

export {};
