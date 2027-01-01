import { blogShareLinks } from '@/lib/blog-share';

describe('blogShareLinks', () => {
  it('builds encoded share URLs for Threads, Facebook, and WhatsApp', () => {
    const links = blogShareLinks('MVP & scope', 'https://dntech.id/id/blog/mvp-scope');

    expect(links.threads).toBe(
      'https://www.threads.com/intent/post?text=MVP%20%26%20scope&url=https%3A%2F%2Fdntech.id%2Fid%2Fblog%2Fmvp-scope',
    );
    expect(links.facebook).toBe(
      'https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fdntech.id%2Fid%2Fblog%2Fmvp-scope',
    );
    expect(links.whatsapp).toBe(
      'https://wa.me/?text=MVP%20%26%20scope%0Ahttps%3A%2F%2Fdntech.id%2Fid%2Fblog%2Fmvp-scope',
    );
  });
});
