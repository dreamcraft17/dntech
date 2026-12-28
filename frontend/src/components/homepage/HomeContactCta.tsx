import { useTranslations } from 'next-intl';
import { ArrowRight, ArrowUpRight, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { resolveCompanyPhone, whatsAppUrl } from '@/lib/contact-links';
import type { PublicSettings } from '@/lib/settings';

interface HomeContactCtaProps {
  settings: PublicSettings;
}

interface Channel {
  label: string;
  value: string;
  href: string;
  external?: boolean;
}

export function HomeContactCta({ settings }: HomeContactCtaProps) {
  const t = useTranslations('home.contactCta');
  const email = settings.companyEmail || 'info@dntech.id';
  const whatsapp = resolveCompanyPhone(settings.companyPhone);
  const linkedin = settings.socialLinks?.linkedin;
  const calendly = settings.calendlyUrl;

  const channels: Channel[] = [
    { label: t('emailLabel'), value: email, href: `mailto:${email}` },
    {
      label: t('whatsappLabel'),
      value: whatsapp,
      href: whatsAppUrl(whatsapp, t('whatsappMessage')),
      external: true,
    },
    ...(linkedin
      ? [{ label: t('linkedinLabel'), value: linkedin.replace(/^https?:\/\/(www\.)?/, ''), href: linkedin, external: true }]
      : []),
  ];

  return (
    <section
      className="home-section home-section--contact v5-band v5-band--navy"
      aria-labelledby="home-contact-heading"
    >
      <div className="v5-contact">
        <div className="v5-contact__lead">
          <p className="v5-contact__kicker">{t('kicker')}</p>
          <h2 id="home-contact-heading" className="epic-reveal">
            {t('title')}
          </h2>
          <p className="v5-contact__body epic-reveal">{t('body')}</p>
          <div className="v5-contact__action">
            {calendly ? (
              <a
                href={calendly}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 border border-white bg-white px-6 py-3 text-base font-semibold text-[var(--primary)]"
              >
                <Calendar className="h-4 w-4" aria-hidden="true" />
                {t('schedule')}
              </a>
            ) : (
              <Button href="/contact" size="lg" variant="inverse">
                {t('discussScope')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>

        <ul className="v5-contact__ledger" aria-label={t('channelsLabel')}>
          {channels.map((channel) => (
            <li key={channel.label}>
              <a
                href={channel.href}
                className="v5-contact__row"
                {...(channel.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                <span className="v5-contact__label">{channel.label}</span>
                <span className="v5-contact__value">{channel.value}</span>
                {channel.external ? (
                  <ArrowUpRight className="v5-contact__arrow h-5 w-5" aria-hidden="true" />
                ) : (
                  <ArrowRight className="v5-contact__arrow h-5 w-5" aria-hidden="true" />
                )}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
