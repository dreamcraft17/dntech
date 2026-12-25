import { useTranslations } from 'next-intl';
import { SectionHeading } from '@/components/homepage/SectionHeading';
import type { HomeStep } from '@/lib/homepage-content';

interface HomeProcessProps {
  steps: HomeStep[];
}

export function HomeProcess({ steps }: HomeProcessProps) {
  const t = useTranslations('home.process');
  return (
    <section id="cara-kerja" className="home-section home-section--process v5-band scroll-mt-20">
      <div className="dn-container v5-index">
        <div className="v5-index__rail">
          <span className="v5-index__num" aria-hidden="true">
            04
          </span>
          <SectionHeading kicker={t('kicker')} title={t('title')} subtitle={t('subtitle')} reveal />
        </div>
        <ol className="v5-spine">
          {steps.map((step) => {
            const n = String(step.step).padStart(2, '0');
            return (
              <li key={step.step}>
                <span className="v5-spine__n">{n}</span>
                <div>
                  <span className="v5-spine__step">{t('stepLabel', { step: step.step })}</span>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
