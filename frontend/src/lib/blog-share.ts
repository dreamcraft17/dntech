/** Public share targets and promo caption for a published blog article. */

export type BlogShareLocale = 'id' | 'en';

export interface BlogShareCaptionInput {
  title: string;
  url: string;
  excerpt?: string | null;
  summary?: string | null;
  locale?: BlogShareLocale;
}

function cleanText(value?: string | null): string {
  return (value || '').replace(/\s+/g, ' ').trim();
}

function clip(value: string, max: number): string {
  if (value.length <= max) return value;
  return `${value.slice(0, max - 1).trimEnd()}…`;
}

export function blogShareLocaleFromUrl(url: string): BlogShareLocale {
  return /\/en(\/|$)/.test(url) ? 'en' : 'id';
}

/** Short status text a reader can paste when Facebook will not accept a prefilled message. */
export function blogShareCaption({
  title,
  url,
  excerpt,
  summary,
  locale,
}: BlogShareCaptionInput): string {
  const language = locale || blogShareLocaleFromUrl(url);
  const headline = cleanText(title);
  const body = clip(cleanText(summary) || cleanText(excerpt), 220);
  const closer = language === 'en'
    ? 'Read the full article on DN Tech:'
    : 'Baca selengkapnya di DN Tech:';

  return [headline, body, `${closer}\n${url}`].filter(Boolean).join('\n\n');
}

export function blogShareLinks(title: string, url: string, caption = blogShareCaption({ title, url })) {
  const text = caption;
  return {
    threads: `https://www.threads.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    whatsapp: `https://wa.me/?text=${encodeURIComponent(text)}`,
  };
}
