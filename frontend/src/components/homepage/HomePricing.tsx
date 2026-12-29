import { useTranslations } from 'next-intl';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import type { HomePricingPlan } from '@/lib/homepage-content';

interface HomePricingProps {
  plans: HomePricingPlan[];
}

export function HomePricing({ plans }: HomePricingProps) {
  const t = useTranslations('home.pricing');
  if (plans.length === 0) return null;

  return (
    <section className="hm-pricing" aria-labelledby="pricing-heading">
      <div className="dn-container">
        <header className="hm-head">
          <h2 id="pricing-heading">{t('title')}</h2>
          <div className="hm-head__aside">
            <p>{t('subtitle')}</p>
            <Button href="/contact">{t('cta')}</Button>
          </div>
        </header>

        <div className="hm-plans">
          {plans.map((plan) => (
            <article key={plan.name} className="hm-plan">
              <h3>{plan.name}</h3>
              <p className="hm-plan__price">{plan.price}</p>
              {plan.timeline && <p className="hm-plan__time">{t('timeline', { value: plan.timeline })}</p>}
              <ul>
                {plan.included.map((line) => (
                  <li key={line}>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    {line}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <p className="hm-pricing__note">{t('scopeNote')}</p>
      </div>
    </section>
  );
}
