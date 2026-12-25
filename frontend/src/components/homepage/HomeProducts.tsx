import { useTranslations } from 'next-intl';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { SectionHeading } from '@/components/homepage/SectionHeading';
import { Button } from '@/components/ui/Button';
import { formatProductStatusBadge } from '@/lib/product-status';
import type { Product } from '@/types';

interface HomeProductsProps {
  products: Product[];
  title?: string;
  subtitle?: string;
}

export function pickHomepageProducts(products: Product[]) {
  if (!products.length) {
    return { featured: undefined, rest: [] as Product[] };
  }
  const featured = products.find((product) => product.featured) ?? products[0];
  const rest = products.filter((product) => product.id !== featured.id).slice(0, 5);
  return { featured, rest };
}

export function productMark(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  const stripped = name.replace(/^dn/i, '');
  if (stripped !== name && stripped[0]) {
    return `D${stripped[0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function productStatusLabel(product: Product): string | null {
  return formatProductStatusBadge(product.launchStatus || product.customerCount);
}

export function HomeProducts({ products, title, subtitle }: HomeProductsProps) {
  const t = useTranslations('home.products');
  const tDefaults = useTranslations('home.defaults');
  const sectionTitle = title ?? tDefaults('productsTitle');
  const sectionSubtitle = subtitle ?? tDefaults('productsSubtitle');
  const { featured, rest } = pickHomepageProducts(products);
  if (!featured) return null;

  const featuredBody =
    featured.tagline && featured.description && featured.description !== featured.tagline
      ? featured.description
      : null;
  const featuredStatus = productStatusLabel(featured);

  return (
    <section className="home-section home-section--products v5-band" aria-label={sectionTitle}>
      <div className="dn-container">
        <SectionHeading kicker={t('kicker')} title={sectionTitle} subtitle={sectionSubtitle} reveal />

        <div className="v5-catalog lg:grid-cols-12">
          <Link
            href={`/products/${featured.slug}`}
            className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 lg:col-span-7"
          >
            <article className="v5-catalog__feature">
              <div className="flex items-start gap-4">
                <span className="v5-mark" aria-hidden="true">
                  {productMark(featured.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {featured.featured && <p className="v5-chip">{t('featuredBadge')}</p>}
                    {featuredStatus && <span className="v5-chip">{featuredStatus}</span>}
                  </div>
                  {featured.category && (
                    <span className="mt-2 inline-block text-xs font-medium text-[var(--accent)]">
                      {featured.category}
                    </span>
                  )}
                </div>
              </div>

              <h3>{featured.name}</h3>
              {(featured.tagline || featured.description) && (
                <p className="mt-3 text-base font-medium leading-relaxed">
                  {featured.tagline || featured.description}
                </p>
              )}
              {featuredBody && (
                <p className="mt-3 line-clamp-3 text-sm leading-relaxed">{featuredBody}</p>
              )}

              <span className="v5-catalog__cta">
                {t('viewProduct', { name: featured.name })}{' '}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </article>
          </Link>

          {rest.length > 0 && (
            <ul className="v5-catalog__rail lg:col-span-5">
              {rest.map((product) => {
                const listStatus = productStatusLabel(product);
                return (
                  <li key={product.id}>
                    <Link href={`/products/${product.slug}`} className="v5-catalog__row">
                      <span className="v5-mark" aria-hidden="true">
                        {productMark(product.name)}
                      </span>
                      <span className="min-w-0">
                        <span className="flex flex-wrap items-center gap-2">
                          {product.category && (
                            <span className="text-xs font-medium text-[var(--secondary)]">
                              {product.category}
                            </span>
                          )}
                          {listStatus && <span className="v5-chip v5-chip--quiet">{listStatus}</span>}
                        </span>
                        <span className="mt-0.5 block font-semibold text-[var(--foreground)]">
                          {product.name}
                        </span>
                        {(product.tagline || product.description) && (
                          <span className="mt-0.5 block line-clamp-2 text-sm text-[var(--muted)]">
                            {product.tagline || product.description}
                          </span>
                        )}
                      </span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="v5-more">
          <Button href="/products" variant="outline">
            {t('viewAll')}
          </Button>
        </div>
      </div>
    </section>
  );
}
