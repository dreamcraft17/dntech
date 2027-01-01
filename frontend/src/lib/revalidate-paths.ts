import { locales } from '@/i18n/routing';

/** Cache tag for `/settings` and the legal pages that read site settings. */
export const SETTINGS_CACHE_TAG = 'settings';

/**
 * Public URLs always include a locale prefix (`/id`, `/en`). Callers still send
 * the unprefixed path (`/`, `/about`), so each path is expanded before
 * `revalidatePath` or the cached locale pages stay stale.
 */
export function expandRevalidatePaths(paths: string[]): string[] {
  const expanded = new Set<string>();

  for (const raw of paths) {
    if (typeof raw !== 'string') continue;
    const path = raw.trim();
    if (!path.startsWith('/')) continue;

    expanded.add(path);
    const alreadyLocalized = locales.some(
      (locale) => path === `/${locale}` || path.startsWith(`/${locale}/`),
    );
    if (alreadyLocalized) continue;

    for (const locale of locales) {
      expanded.add(path === '/' ? `/${locale}` : `/${locale}${path}`);
    }
  }

  return [...expanded];
}
