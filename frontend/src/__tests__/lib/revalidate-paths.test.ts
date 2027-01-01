import { expandRevalidatePaths } from '@/lib/revalidate-paths';

describe('expandRevalidatePaths', () => {
  it('adds the locale-prefixed public URLs', () => {
    expect(expandRevalidatePaths(['/', '/about', '/contact'])).toEqual([
      '/',
      '/id',
      '/en',
      '/about',
      '/id/about',
      '/en/about',
      '/contact',
      '/id/contact',
      '/en/contact',
    ]);
  });

  it('leaves a path that already includes the locale alone', () => {
    expect(expandRevalidatePaths(['/id/about'])).toEqual(['/id/about']);
  });
});
