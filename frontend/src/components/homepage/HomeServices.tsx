import { useTranslations } from 'next-intl';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { SectionHeading } from '@/components/homepage/SectionHeading';
import { Button } from '@/components/ui/Button';
import type { Service } from '@/types';
import type { HomeServiceCard } from '@/lib/homepage-content';

interface HomeServicesProps {
  services: Service[];
  defaults: HomeServiceCard[];
}

export function HomeServices({ services, defaults }: HomeServicesProps) {
  const t = useTranslations('home.services');
  const apiItems = services.slice(0, 4).map((s) => ({
    name: s.name,
    description: s.description,
    slug: s.slug,
    category: s.category,
  }));

  const items = (apiItems.length > 0 ? apiItems : defaults).slice(0, 4);
  if (items.length === 0) return null;

  return (
    <section className="home-section home-section--services v5-band v5-band--sheet" aria-labelledby="services-heading">
      <div className="dn-container">
        <SectionHeading
          kicker={t('kicker')}
          titleId="services-heading"
          title={t('title')}
          subtitle={t('subtitle')}
          reveal
        />

        <ul className="v5-register">
          {items.map((item, index) => {
            const n = String(index + 1).padStart(2, '0');
            const row = (
              <>
                <span className="v5-register__n" aria-hidden="true">
                  {n}
                </span>
                <span>
                  {item.category && <span className="v5-register__meta">{item.category}</span>}
                  <h3>{item.name}</h3>
                </span>
                {item.description ? <p>{item.description}</p> : <p />}
                {item.slug ? (
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--primary)]">
                    {t('viewService')}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                ) : (
                  <span />
                )}
              </>
            );

            return (
              <li key={item.slug || item.name}>
                {item.slug ? (
                  <Link href={`/services/${item.slug}`} className="v5-register__row">
                    {row}
                  </Link>
                ) : (
                  <div className="v5-register__row">{row}</div>
                )}
              </li>
            );
          })}
        </ul>

        <div className="v5-more">
          <Button href="/services" variant="outline">
            {t('viewAll')}
          </Button>
        </div>
      </div>
    </section>
  );
}
