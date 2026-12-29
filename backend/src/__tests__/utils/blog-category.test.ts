import { BLOG_CATEGORIES, blogCategoryKey, matchBlogCategory } from '../../utils/blog-category';

describe('blogCategoryKey', () => {
  it.each([
    ['HR Technology', 'hr'],
    ['HR & Operasional', 'hr'],
    ['Manajemen SDM', 'hr'],
    ['Sumber Daya Manusia', 'hr'],
    ['Solusi HRIS', 'hr'],
    ['Solusi ERP', 'erp'],
    ['Integrasi sistem', 'erp'],
    ['Pengembangan Perangkat Lunak', 'software'],
    ['Pengembangan Produk', 'software'],
    ['Product engineering', 'software'],
    ['Business Process Improvement', 'operations'],
    ['Alur Kerja Bisnis', 'operations'],
    ['Operasional Bisnis', 'operations'],
    ['Project Management', 'operations'],
    ['Artificial Intelligence', 'technology'],
    ['Teknologi & Bisnis', 'technology'],
    ['科技', 'technology'],
    ['技术动态', 'technology'],
    ['business', 'business'],
    ['Business Strategy', 'business'],
    ['Tips Bisnis', 'business'],
    ['Profil Perusahaan', 'business'],
    ['Kuliner', 'business'],
  ])('puts %s in %s', (raw, key) => {
    expect(blogCategoryKey(raw)).toBe(key);
  });

  it('maps its own labels back to the same group in both languages', () => {
    for (const { key, id, en } of BLOG_CATEGORIES) {
      expect(matchBlogCategory(id)).toBe(key);
      expect(matchBlogCategory(en)).toBe(key);
    }
  });

  it('keeps posts without a category uncategorized', () => {
    expect(blogCategoryKey(null)).toBeNull();
    expect(blogCategoryKey('  ')).toBeNull();
  });
});
