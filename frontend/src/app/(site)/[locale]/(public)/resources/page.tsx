import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { NewsletterForm } from '@/components/forms/NewsletterForm';
import { getPublicSettings, getResources } from '@/lib/settings';
import { buildMetadata, getPageSeo } from '@/lib/seo';
import type { Metadata } from 'next';
import { Link } from '@/i18n/navigation';
import { PageEndCta } from '@/components/layout/PageEndCta';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const seo = getPageSeo('resources', locale);
  return buildMetadata({
    title: seo.title,
    description: seo.description,
    path: '/resources',
    keywords: seo.keywords,
    locale,
  });
}

export default async function ResourcesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ type?: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [settings, t, query] = await Promise.all([
    getPublicSettings(),
    getTranslations({ locale, namespace: 'pages' }),
    searchParams,
  ]);
  const resources = getResources(settings);
  const types = [...new Set(resources.map((resource) => resource.type).filter((type): type is string => Boolean(type)))];
  // An unknown ?type= falls back to the full list instead of an empty page.
  const activeType = query.type && types.includes(query.type) ? query.type : undefined;
  const shown = activeType ? resources.filter((resource) => resource.type === activeType) : resources;

  return (
    <div className="dn-catalog">
      <header className="dn-catalog__intro">
        <p className="dn-kicker">{t('resources.kicker')}</p>
        <h1 className="dn-display">{t('resources.title')}</h1>
        <p className="dn-lead">{t('resources.description')}</p>
      </header>

      <section className="dn-catalog__body" aria-label={t('resources.title')}>
        {types.length > 1 && (
          <nav className="dn-filter" aria-label={t('resources.filterAria')}>
            <Link href="/resources" aria-current={!activeType ? 'page' : undefined}>
              {t('resources.allTypes')}
            </Link>
            {types.map((type) => (
              <Link
                key={type}
                href={`/resources?type=${encodeURIComponent(type)}`}
                aria-current={activeType === type ? 'page' : undefined}
              >
                {type}
              </Link>
            ))}
          </nav>
        )}

        {shown.length > 0 ? (
          <ol className="dn-register dn-guides">
            {shown.map((resource) => (
              <li key={resource.title} className="dn-register__row">
                <span>
                  {resource.type && <span className="dn-register__meta">{resource.type}</span>}
                  <h2>{resource.title}</h2>
                </span>
                <span>{resource.description && <p>{resource.description}</p>}</span>
                {resource.downloadUrl ? (
                  <a
                    href={resource.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="dn-register__go"
                    aria-label={t('resources.downloadAria', { title: resource.title })}
                  >
                    {t('resources.download')}
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : (
                  <Link
                    href="/contact"
                    className="dn-register__go"
                    aria-label={t('resources.requestAria', { title: resource.title })}
                  >
                    {t('resources.requestAccess')}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}
              </li>
            ))}
          </ol>
        ) : (
          <p className="dn-empty">
            {t('resources.empty')} <Link href="/contact">{t('resources.emptyAction')}</Link>
          </p>
        )}

        <div className="dn-guides__news">
          <NewsletterForm />
        </div>
      </section>

      <PageEndCta />
    </div>
  );
}
