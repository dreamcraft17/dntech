import { useTranslations } from 'next-intl';
import type { HomeAdvantage } from '@/lib/homepage-content';

interface HomeAdvantagesProps {
  advantages: HomeAdvantage[];
}

/** One promise at poster size, the rest as footnotes. Pricing follows directly after it. */
export function HomeAdvantages({ advantages }: HomeAdvantagesProps) {
  const t = useTranslations('home.advantages');
  if (advantages.length === 0) return null;

  const [lead, ...rest] = advantages;

  return (
    <section className="hm-why" aria-labelledby="why-heading">
      <div className="dn-container">
        <div className="hm-why__top">
          <h2 id="why-heading">{t('title')}</h2>
          <p>{t('leadLabel')}</p>
        </div>
        <h3 className="hm-why__lead">{lead.title}</h3>
        <p className="hm-why__text">{lead.description}</p>

        {rest.length > 0 && (
          <ul className="hm-why__rest epic-reveal">
            {rest.map((item) => (
              <li key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
