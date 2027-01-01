jest.mock('../../config/database', () => ({
  __esModule: true,
  default: {},
}));

import { publicBlogAuthorName, TEAM_AUTHOR_FALLBACK } from '../../utils/blog-author';

describe('publicBlogAuthorName', () => {
  it('prefers the stored team byline', () => {
    expect(publicBlogAuthorName({
      authorName: 'Dozer Napitupulu',
      author: { name: 'Administrator' },
    })).toBe('Dozer Napitupulu');
  });

  it('falls back to the admin name, then Tim DN Tech', () => {
    expect(publicBlogAuthorName({ author: { name: 'Administrator' } })).toBe('Administrator');
    expect(publicBlogAuthorName({})).toBe(TEAM_AUTHOR_FALLBACK);
  });
});
