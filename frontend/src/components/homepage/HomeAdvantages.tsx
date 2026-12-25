import { useTranslations } from 'next-intl';
import { SectionHeading } from '@/components/homepage/SectionHeading';
import type { HomeAdvantage } from '@/lib/homepage-content';

interface HomeAdvantagesProps {
  advantages: HomeAdvantage[];
}

export function HomeAdvantages({ advantages }: HomeAdvantagesProps) {
  const t = useTranslations('home.advantages');
  if (advantages.length === 0) return null;

  const [lead, ...rest] = advantages;

  return (
    <section className="home-section home-section--advantages v5-band v5-band--navy">
      <div className="dn-container">
        <SectionHeading kicker={t('kicker')} title={t('title')} onDark reveal />
        <div className="v5-lead">
          <p className="v5-lead__label">{t('leadLabel')}</p>
          <h3>{lead.title}</h3>
          <p>{lead.description}</p>
        </div>
        {rest.length > 0 && (
          <ul className="v5-notes">
            {rest.map((item) => (
              <li key={item.title}>
                <h4>{item.title}</h4>
                <p>{item.description}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
