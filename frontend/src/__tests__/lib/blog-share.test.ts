import { blogShareCaption, blogShareLinks } from '@/lib/blog-share';

describe('blogShareCaption', () => {
  it('builds an Indonesian promo caption from the meta description', () => {
    expect(blogShareCaption({
      title: 'MVP & scope',
      url: 'https://dntech.id/id/blog/mvp-scope',
      excerpt: 'Cuplikan lama',
      summary: 'Scope yang jelas membuat MVP lebih cepat selesai.',
      locale: 'id',
    })).toBe(
      'MVP & scope\n\nScope yang jelas membuat MVP lebih cepat selesai.\n\nBaca selengkapnya di DN Tech:\nhttps://dntech.id/id/blog/mvp-scope',
    );
  });

  it('falls back to the excerpt and English closer', () => {
    expect(blogShareCaption({
      title: 'Clear scope',
      url: 'https://dntech.id/en/blog/clear-scope',
      excerpt: 'A short summary for founders.',
    })).toContain('Read the full article on DN Tech:');
  });
});

describe('blogShareLinks', () => {
  it('builds encoded share URLs and keeps Facebook on the article URL only', () => {
    const caption = 'Clear scope\n\nhttps://dntech.id/id/blog/mvp-scope';
    const links = blogShareLinks('MVP & scope', 'https://dntech.id/id/blog/mvp-scope', caption);

    expect(links.threads).toBe(
      `https://www.threads.com/intent/post?text=${encodeURIComponent(caption)}&url=https%3A%2F%2Fdntech.id%2Fid%2Fblog%2Fmvp-scope`,
    );
    expect(links.facebook).toBe(
      'https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fdntech.id%2Fid%2Fblog%2Fmvp-scope',
    );
    expect(links.whatsapp).toBe(
      `https://wa.me/?text=${encodeURIComponent(caption)}`,
    );
  });
});
