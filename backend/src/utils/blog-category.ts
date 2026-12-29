import type { SiteLocale } from './blog-locale';

/**
 * Posts store free-text categories, many of them invented per article by the AI.
 * The public blog groups them into this fixed list at read time, so the stored
 * values stay untouched and old `?category=` links keep working.
 */
export const BLOG_CATEGORIES = [
  { key: 'business', id: 'Strategi Bisnis', en: 'Business Strategy' },
  { key: 'operations', id: 'Proses & Operasional', en: 'Process & Operations' },
  { key: 'hr', id: 'HR & Karyawan', en: 'HR & People' },
  { key: 'erp', id: 'ERP & Integrasi', en: 'ERP & Integration' },
  { key: 'software', id: 'Pengembangan Software', en: 'Software Development' },
  { key: 'technology', id: 'AI & Teknologi', en: 'AI & Technology' },
] as const;

export type BlogCategoryKey = (typeof BLOG_CATEGORIES)[number]['key'];

/** First match wins, so specific subjects come before broad words like "bisnis". */
const RULES: [BlogCategoryKey, RegExp][] = [
  ['hr', /\b(hr|hris|sdm|people|payroll|absensi|karyawan)\b|human resource|sumber daya manusia/],
  ['erp', /\berp\b|integra/],
  ['technology', /\bai\b|artificial intelligence|kecerdasan buatan/],
  ['software', /software|perangkat lunak|rekayasa|engineering|aplikasi|startup|scaling|tech stack|devops|\b(web|mobile)\b|\bprodu(k|cts?)\b/],
  ['operations', /proses|process|workflow|alur kerja|operasi|operation|proyek|project/],
  ['technology', /teknologi|technolog|digital|科技|技术/],
  ['business', /bisnis|business|strateg|marketing|pemasaran|perusahaan|insight|\bblog\b/],
];

/** Null when the text matches no group. */
export function matchBlogCategory(raw?: string | null): BlogCategoryKey | null {
  const value = raw?.trim().toLowerCase();
  if (!value) return null;
  return RULES.find(([, pattern]) => pattern.test(value))?.[0] ?? null;
}

/** Group a stored category belongs to. Unrecognized text lands in `business`. */
export function blogCategoryKey(raw?: string | null): BlogCategoryKey | null {
  if (!raw?.trim()) return null;
  return matchBlogCategory(raw) ?? 'business';
}

export function blogCategoryLabel(key: BlogCategoryKey, locale: SiteLocale): string {
  return BLOG_CATEGORIES.find((category) => category.key === key)![locale];
}
