import { useTranslations } from 'next-intl';
import { ArrowUpRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';

const paths = [
  { key: 'build', href: '/services', n: '01' },
  { key: 'workflow', href: '/contact?intent=workflow-integration', n: '02' },
  { key: 'evaluate', href: '/products', n: '03' },
] as const;

export function HomeJobPaths() {
  const t = useTranslations('home.jobPaths');

  return (
    <section
      className="home-section-alt home-section--paths v5-band v5-band--sheet"
      aria-labelledby="job-paths-heading"
    >
      <div className="dn-container v5-index">
        <header className="v5-index__rail epic-reveal">
          <span className="v5-index__num" aria-hidden="true">
            01
          </span>
          <p className="dn-kicker mt-3">{t('kicker')}</p>
          <h2 id="job-paths-heading" className="dn-display dn-h2 mt-3">
            {t('title')}
          </h2>
          <p className="mt-4 text-base leading-7 text-[var(--muted)]">{t('subtitle')}</p>
        </header>

        <ul className="v5-paths epic-stagger">
          {paths.map(({ key, href, n }) => (
            <li key={key} className="epic-stagger-item">
              <Link href={href} className="v5-path">
                <span className="v5-path__n" aria-hidden="true">
                  {n}
                </span>
                <span>
                  <span className="v5-path__label">{t(`${key}.label`)}</span>
                  <h3>{t(`${key}.title`)}</h3>
                </span>
                <p className="v5-path__desc">{t(`${key}.description`)}</p>
                <span className="v5-path__cta">
                  {t('cta')}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
