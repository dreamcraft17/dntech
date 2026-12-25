import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/Button';
import { SectionHeading } from '@/components/homepage/SectionHeading';
import type { HomePricingPlan } from '@/lib/homepage-content';

interface HomePricingProps {
  plans: HomePricingPlan[];
}

export function HomePricing({ plans }: HomePricingProps) {
  const t = useTranslations('home.pricing');
  return (
    <section className="home-section home-section--pricing v5-band">
      <div className="dn-container">
        <SectionHeading kicker={t('kicker')} title={t('title')} subtitle={t('subtitle')} reveal />
        <div className="v5-plans">
          {plans.map((plan, index) => (
            <article key={plan.name} className="v5-plan">
              <div>
                <span className="v5-index__num">{String(index + 1).padStart(2, '0')}</span>
                <h3 className="mt-2">{plan.name}</h3>
              </div>
              <div>
                <p className="v5-plan__price">{plan.price}</p>
                {plan.timeline && (
                  <p className="v5-plan__time">{t('timeline', { value: plan.timeline })}</p>
                )}
              </div>
              <ul>
                {plan.included.map((line) => (
                  <li key={line}>
                    <span aria-hidden="true">—</span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <p className="v5-scope">{t('scopeNote')}</p>
        <div className="v5-more">
          <Button href="/contact">{t('cta')}</Button>
        </div>
      </div>
    </section>
  );
}
