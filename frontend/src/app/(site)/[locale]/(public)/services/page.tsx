import { ArrowRight } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { JsonLd, breadcrumbSchema, itemListSchema } from '@/components/seo/JsonLd';
import { buildMetadata, getPageSeo, localePath, SITE_URL } from '@/lib/seo';
import { fetchPublicApiList } from '@/lib/server-api';
import { withLocale } from '@/lib/api';
import type { Service } from '@/types';
import type { Metadata } from 'next';
import { Link } from '@/i18n/navigation';
import { PageEndCta } from '@/components/layout/PageEndCta';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const seo = getPageSeo('services', locale);
  return buildMetadata({
    title: seo.title,
    description: seo.description,
    path: '/services',
    keywords: seo.keywords,
    locale,
  });
}

async function getServices(searchParams: { category?: string; search?: string }, locale: string) {
  const params = new URLSearchParams();
  if (searchParams.category) params.set('category', searchParams.category);
  if (searchParams.search) params.set('search', searchParams.search);
  return fetchPublicApiList<Service>(withLocale(`/services?${params}`, locale), 60);
}

export default async function ServicesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string; search?: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('catalog');
  const query = await searchParams;
  const services = await getServices(query, locale);
  const categories = [...new Set(services.map((s) => s.category).filter(Boolean))];
  const base = `${SITE_URL}${localePath('/services', locale)}`;

  return (
    <>
      <JsonLd data={breadcrumbSchema([
        { name: t('breadcrumb.home'), url: `${SITE_URL}${localePath('/', locale)}` },
        { name: t('breadcrumb.services'), url: base },
      ])} />
      {services.length > 0 && (
        <JsonLd data={itemListSchema(services.map((s) => ({
          name: s.name,
          url: `${base}/${s.slug}`,
        })))} />
      )}

      <div className="dn-catalog">
        <header className="dn-catalog__intro">
          <p className="dn-kicker">{t('services.kicker')}</p>
          <h1 className="dn-display">{t('services.title')}</h1>
          <p className="dn-lead">{t('services.description')}</p>
        </header>

        <section className="dn-catalog__body" aria-label={t('services.title')}>
          {categories.length > 0 && (
            <nav className="dn-filter" aria-label={t('services.filterAria')}>
              <Link href="/services" aria-current={!query.category ? 'page' : undefined}>
                {t('common.all')}
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat}
                  href={`/services?category=${encodeURIComponent(cat!)}`}
                  aria-current={query.category === cat ? 'page' : undefined}
                >
                  {cat}
                </Link>
              ))}
            </nav>
          )}

          {services.length > 0 ? (
            <ol className="dn-register">
              {services.map((service, index) => {
                const features = Array.isArray(service.features)
                  ? service.features.slice(0, 3)
                  : [];
                return (
                  <li key={service.id}>
                    <Link href={`/services/${service.slug}`} className="dn-register__row">
                      <span className="dn-register__n" aria-hidden="true">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span>
                        {service.category && (
                          <span className="dn-register__meta">{service.category}</span>
                        )}
                        <h2>{service.name}</h2>
                      </span>
                      <span>
                        <p>{service.description}</p>
                        {features.length > 0 && (
                          <ul className="dn-register__features">
                            {features.map((feature) => (
                              <li key={feature.title}>{feature.title}</li>
                            ))}
                          </ul>
                        )}
                      </span>
                      <span className="dn-register__go">
                        {t('common.viewDetail')}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="dn-empty">{t('services.empty')}</p>
          )}
        </section>

        <PageEndCta />
      </div>
    </>
  );
}
