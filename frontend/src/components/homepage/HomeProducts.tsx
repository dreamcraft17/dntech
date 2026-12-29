import { useTranslations } from 'next-intl';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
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
  // dn* first: dnShop Finance is DS, so it never collides with dnFinance (DF).
  const sibling = name.trim().match(/^dn(\S)/i);
  if (sibling) return `D${sibling[1]}`.toUpperCase();
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

/**
 * Edge-to-edge colour panels. The featured product is open at rest; hovering or
 * focusing another panel opens that one instead (CSS only, see homepage.css).
 */
export function HomeProducts({ products, title, subtitle }: HomeProductsProps) {
  const t = useTranslations('home.products');
  const tDefaults = useTranslations('home.defaults');
  const { featured, rest } = pickHomepageProducts(products);
  if (!featured) return null;

  return (
    <section className="hm-products" aria-labelledby="products-heading">
      <header className="dn-container hm-head">
        <h2 id="products-heading">{title ?? tDefaults('productsTitle')}</h2>
        <div className="hm-head__aside">
          <p>{subtitle ?? tDefaults('productsSubtitle')}</p>
          <Button href="/products" variant="outline">
            {t('viewAll')}
          </Button>
        </div>
      </header>

      <ul className="hm-panels">
        {[featured, ...rest].map((product) => {
          const status = formatProductStatusBadge(product.launchStatus || product.customerCount);
          const lead = product.tagline || product.description;
          const body = product.tagline && product.description !== product.tagline ? product.description : null;

          return (
            <li key={product.id} className="hm-panel">
              <Link href={`/products/${product.slug}`} className="hm-panel__link">
                <span className="hm-panel__mark" aria-hidden="true">
                  {productMark(product.name)}
                </span>
                <div className="hm-panel__name">
                  {product.category && <p>{product.category}</p>}
                  <h3>{product.name}</h3>
                </div>
                <div className="hm-panel__detail">
                  {status && <p className="hm-panel__status">{status}</p>}
                  {lead && <p className="hm-panel__lead">{lead}</p>}
                  {body && <p className="hm-panel__body">{body}</p>}
                  <span className="hm-panel__cta">
                    {t('viewProduct', { name: product.name })}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
