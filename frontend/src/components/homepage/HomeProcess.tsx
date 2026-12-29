import type { CSSProperties } from 'react';
import { useTranslations } from 'next-intl';
import type { HomeStep } from '@/lib/homepage-content';

interface HomeProcessProps {
  steps: HomeStep[];
}

const COLUMNS = 12;
const BAR_SPAN = 3;
const NOTE_SPAN = 4;

/**
 * Places a step on the 12-column chart. Bars walk from the first column to the
 * last; the note sits after the bar in the first half and before it in the second.
 */
export function chartPosition(index: number, total: number) {
  const lastStart = COLUMNS - BAR_SPAN + 1;
  const bar = total > 1 ? Math.round(1 + (index * (lastStart - 1)) / (total - 1)) : 1;
  const after = bar + BAR_SPAN;
  const note = after + NOTE_SPAN - 1 <= COLUMNS ? after : bar - NOTE_SPAN;
  return { bar, note };
}

export function HomeProcess({ steps }: HomeProcessProps) {
  const t = useTranslations('home.process');

  return (
    <section id="cara-kerja" className="hm-process scroll-mt-20" aria-labelledby="process-heading">
      <div className="dn-container">
        <header className="hm-head hm-head--dark">
          <h2 id="process-heading">{t('title')}</h2>
          <div className="hm-head__aside">
            <p>{t('subtitle')}</p>
          </div>
        </header>

        <ol className="hm-chart epic-stagger">
          {steps.map((step, index) => {
            const { bar, note } = chartPosition(index, steps.length);
            return (
              <li
                key={step.step}
                className="hm-chart__row"
                style={{ '--bar': bar, '--note': note, '--row': index } as CSSProperties}
              >
                <div className="hm-chart__bar">
                  <span className="sr-only">{t('stepLabel', { step: step.step })}</span>
                  <span className="hm-chart__n" aria-hidden="true">
                    {String(step.step).padStart(2, '0')}
                  </span>
                  <h3>{step.title}</h3>
                </div>
                <p className="hm-chart__note">{step.description}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
