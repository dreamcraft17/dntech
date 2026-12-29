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

/** Services as running text: the name leads the sentence that explains it. */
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
              <div>
                <h3>{item.name}</h3> <p>{item.description}</p>
              </div>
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
