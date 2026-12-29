import { useTranslations } from 'next-intl';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { HomeStrands } from '@/components/homepage/HomeStrands';

const PATHS = [
  { key: 'build', href: '/services' },
  { key: 'workflow', href: '/contact?intent=workflow-integration' },
  { key: 'evaluate', href: '/products' },
] as const;

const SOURCES = ['spreadsheet', 'chat', 'receipts', 'attendance', 'legacy'] as const;

/** Second half of the opening scene: the tangle, and the three ways out of it. */
export function HomeJobPaths() {
  const t = useTranslations('home.jobPaths');

  return (
    <section className="hm-stage" aria-labelledby="job-paths-heading">
      <div className="dn-container">
        <header className="hm-stage__head">
          <h2 id="job-paths-heading">{t('title')}</h2>
          <p>{t('subtitle')}</p>
        </header>

        <div className="hm-stage__sources" aria-hidden="true">
          {SOURCES.map((source) => (
            <span key={source} className={`hm-stage__source hm-stage__source--${source}`}>
              {t(`sources.${source}`)}
            </span>
          ))}
        </div>
        <HomeStrands />

        <ul className="hm-paths">
          {PATHS.map(({ key, href }) => (
            <li key={key} className={`hm-path hm-path--${key}`}>
              <span className="hm-path__rails" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <Link href={href} className="hm-path__link">
                <span className="hm-path__label">{t(`${key}.label`)}</span>
                <h3>{t(`${key}.title`)}</h3>
                <p>{t(`${key}.description`)}</p>
                <span className="hm-path__cta">
                  {t('cta')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
