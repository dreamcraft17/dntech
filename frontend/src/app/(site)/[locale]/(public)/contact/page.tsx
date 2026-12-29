import { getTranslations, setRequestLocale } from 'next-intl/server';
import { MultiStepForm } from '@/components/forms/MultiStepForm';
import { CalendlyEmbed } from '@/components/interactive/CalendlyEmbed';
import { buildMetadata, getPageSeo } from '@/lib/seo';
import { getPublicSettings } from '@/lib/settings';
import { fetchPublicApiList } from '@/lib/server-api';
import type { Service } from '@/types';
import { resolveCompanyPhone, whatsAppUrl } from '@/lib/contact-links';
import type { Metadata } from 'next';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const seo = getPageSeo('contact', locale);
  return buildMetadata({
    title: seo.title,
    description: seo.description,
    path: '/contact',
    keywords: seo.keywords,
    locale,
  });
}

async function getContactData() {
  const [settings, services] = await Promise.all([
    getPublicSettings(),
    fetchPublicApiList<Service>('/services', 60),
  ]);
  return { settings, services };
}

export default async function ContactPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ service?: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const { service } = await searchParams;
  const [{ settings, services }, t] = await Promise.all([
    getContactData(),
    getTranslations({ locale, namespace: 'pages' }),
  ]);
  const calendlyUrl = settings.calendlyUrl;
  const whatsapp = resolveCompanyPhone(settings.companyPhone);
  // Same public address as the homepage when settings have no email.
  const email = settings.companyEmail || 'info@dntech.id';

  const channels = [
    {
      label: t('contact.labels.whatsapp'),
      value: whatsapp,
      href: whatsAppUrl(whatsapp, t('contact.whatsappPrefill')),
      external: true,
    },
    {
      label: t('contact.labels.email'),
      value: email,
      href: `mailto:${email}`,
      external: false,
    },
    settings.companyAddress
      ? { label: t('contact.labels.address'), value: settings.companyAddress }
      : null,
    settings.businessHours
      ? { label: t('contact.labels.hours'), value: settings.businessHours }
      : null,
  ].filter(Boolean) as { label: string; value: string; href?: string; external?: boolean }[];

  return (
    <div className="dn-catalog">
      <header className="dn-catalog__intro">
        <p className="dn-kicker">{t('contact.kicker')}</p>
        <h1 className="dn-display">{t('contact.title')}</h1>
        <p className="dn-lead">{t('contact.description')}</p>
      </header>

      <section className="dn-catalog__body dn-contact" aria-label={t('contact.kicker')}>
        <ul className="dn-contact__channels">
          {channels.map((channel) => (
            <li key={channel.label}>
              <span>{channel.label}</span>
              {channel.href ? (
                <a
                  href={channel.href}
                  {...(channel.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  {channel.value}
                </a>
              ) : (
                <strong>{channel.value}</strong>
              )}
            </li>
          ))}
        </ul>

        <div className="dn-contact__brief">
          <div className="dn-contact__brief-head">
            <div>
              <p className="dn-kicker">{t('contact.briefKicker')}</p>
              <h2>{t('contact.briefHeading')}</h2>
            </div>
            <p>{t('contact.briefDuration')}</p>
          </div>
          <MultiStepForm
            source="contact-form"
            pageSource="/contact"
            defaultService={service}
            services={services.map((s) => ({ value: s.slug, label: s.name }))}
          />
          {calendlyUrl && (
            <div className="dn-contact__calendly">
              <CalendlyEmbed url={calendlyUrl} />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
