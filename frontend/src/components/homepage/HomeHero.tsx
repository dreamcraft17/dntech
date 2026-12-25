import { useTranslations } from 'next-intl';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import type { resolveHomeContent } from '@/lib/homepage-content';

type HomeContent = ReturnType<typeof resolveHomeContent>;

interface HomeHeroProps {
  content: HomeContent;
}

function HeroKicker({ subtitle }: { subtitle: string }) {
  if (subtitle.endsWith('.id')) {
    return (
      <>
        {subtitle.slice(0, -3)}
        <span className="text-white">.id</span>
      </>
    );
  }
  return <>{subtitle}</>;
}

export function HomeHero({ content }: HomeHeroProps) {
  const t = useTranslations('home.hero');
  return (
    <section
      className="scene scene-hero homepage-hero relative overflow-hidden text-white"
      data-scene="hero"
      aria-label={t('brandRole')}
    >
      <div
        className="layer depth-0 bg-cover bg-center"
        data-depth="0"
        style={{ backgroundImage: "url('/hero_bg.png')" }}
        aria-hidden="true"
      />
      <div className="layer depth-1" data-depth="1" aria-hidden="true" />
      <div className="layer depth-2 homepage-hero__grid" data-depth="2" aria-hidden="true" />

      <div className="homepage-hero__inner dn-container">
        <div className="homepage-hero__mast epic-reveal">
          <strong>DN Tech</strong>
          <span>{t('brandRole')}</span>
          <span className="homepage-hero__loc">{t('locationIndex')}</span>
        </div>

        <div className="homepage-hero__stage">
          <div className="homepage-hero__copy epic-copy" data-depth="4">
            <p className="homepage-hero__kicker epic-reveal">
              <HeroKicker subtitle={content.heroSubtitle} />
            </p>
            <h1 className="home-hero-title dn-display">{content.heroTitle}</h1>
            <p className="homepage-hero__support epic-reveal">{content.heroSupporting}</p>
            <div className="homepage-hero__actions epic-reveal">
              <Button href={content.heroPrimaryCta.href} size="lg" variant="inverse" className="rounded-sm">
                {content.heroPrimaryCta.label} <ArrowRight className="h-4 w-4" />
              </Button>
              <Button href={content.heroSecondaryCta.href} size="lg" variant="outline-on-dark" className="rounded-sm">
                {content.heroSecondaryCta.label}
              </Button>
            </div>
            <p className="homepage-hero__promise epic-reveal">{t('promise')}</p>
          </div>

          {content.heroBadges.length > 0 && (
            <aside
              className="hero-brief-panel homepage-hero__brief epic-reveal"
              data-depth="3"
              aria-label={t('asideLabel')}
            >
              <div className="homepage-hero__brief-head">
                <span>{t('briefLabel')}</span>
                <span>{t('briefRef')}</span>
              </div>
              <p>{t('briefIntro')}</p>
              <ol className="epic-stagger epic-reveal">
                {content.heroBadges.map((badge, index) => (
                  <li key={badge} className="epic-stagger-item">
                    <span>0{index + 1}</span>
                    <span>{badge}</span>
                  </li>
                ))}
              </ol>
              <p className="homepage-hero__brief-foot">{t('briefFootnote')}</p>
            </aside>
          )}
        </div>

        {content.advantages.length > 0 && (
          <div className="homepage-hero__facts epic-stagger epic-reveal">
            {content.advantages.slice(0, 3).map((advantage) => (
              <p key={advantage.title} className="epic-stagger-item">
                {advantage.title}
              </p>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
