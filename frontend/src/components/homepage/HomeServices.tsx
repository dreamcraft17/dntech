import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/Button';
import type { Service } from '@/types';
import type { HomeServiceCard } from '@/lib/homepage-content';

interface HomeServicesProps {
  services: Service[];
  defaults: HomeServiceCard[];
}

const MAX_SERVICES = 6;

/** CMS descriptions run to several paragraphs; the homepage only needs the opening sentence. */
export function firstSentence(text: string): string {
  return text.trim().split(/(?<=[.!?])\s+(?=\p{Lu})/u)[0];
}

/** A ruled two-column index: service name, then one sentence about it. */
export function HomeServices({ services, defaults }: HomeServicesProps) {
  const t = useTranslations('home.services');
  const items: HomeServiceCard[] = (services.length > 0 ? services : defaults).slice(0, MAX_SERVICES);
  if (items.length === 0) return null;

  return (
    <section className="hm-services" aria-labelledby="services-heading">
      <div className="dn-container hm-services__grid">
        <header className="hm-services__head">
          <h2 id="services-heading">{t('title')}</h2>
          <p>{t('subtitle')}</p>
          <Button href="/services" variant="outline">
            {t('viewAll')}
          </Button>
        </header>

        <ul className="hm-services__list">
          {items.map((item) => {
            const text = (
              <>
                <h3>{item.name}</h3>
                <p>{firstSentence(item.description)}</p>
              </>
            );
            return (
              <li key={item.slug || item.name}>
                {item.slug ? (
                  <Link href={`/services/${item.slug}`} className="hm-service">
                    {text}
                  </Link>
                ) : (
                  <div className="hm-service">{text}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
