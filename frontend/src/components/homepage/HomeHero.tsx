import { useTranslations } from 'next-intl';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import type { ResolvedHomeContent } from '@/lib/homepage-content';

/** Breaks a two-clause headline after its comma so each clause gets its own line on wide screens. */
function titleLines(title: string): string[] {
  const comma = title.indexOf(', ');
  return comma === -1 ? [title] : [title.slice(0, comma + 1), title.slice(comma + 2)];
}

export function HomeHero({ content }: { content: ResolvedHomeContent }) {
  const t = useTranslations('home.hero');
  const lines = titleLines(content.heroTitle);

  return (
    <section className="hm-hero" aria-labelledby="home-title">
      <div className="dn-container">
        <div className="hm-hero__meta">
          <p>
            <strong>{content.heroSubtitle}</strong> {t('brandRole')}
          </p>
          {content.heroBadges.length > 0 && (
            <ul>
              {content.heroBadges.map((badge) => (
                <li key={badge}>{badge}</li>
              ))}
            </ul>
          )}
        </div>

        <h1 id="home-title" className="hm-hero__title">
          {lines.map((line, index) => (
            <span key={line}>
              {line}
              {index < lines.length - 1 && ' '}
            </span>
          ))}
        </h1>

        <div className="hm-hero__foot">
          <p className="hm-hero__support">{content.heroSupporting}</p>
          <div className="hm-hero__actions">
            <Button href={content.heroPrimaryCta.href} size="lg">
              {content.heroPrimaryCta.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button href={content.heroSecondaryCta.href} size="lg" variant="outline">
              {content.heroSecondaryCta.label}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
