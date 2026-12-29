import { useTranslations } from 'next-intl';
import { ArrowRight, ArrowUpRight, Calendar } from 'lucide-react';
import { Link } from '@/i18n/navigation';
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

/** Closing band: the headline, then one full-width bar where every cell is a way to reach us. */
export function HomeContactCta({ settings }: HomeContactCtaProps) {
  const t = useTranslations('home.contactCta');
  const email = settings.companyEmail || 'info@dntech.id';
  const whatsapp = resolveCompanyPhone(settings.companyPhone);
  const linkedin = settings.socialLinks?.linkedin;
  const calendly = settings.calendlyUrl;

  const channels: Channel[] = [
    {
      label: t('whatsappLabel'),
      value: whatsapp,
      href: whatsAppUrl(whatsapp, t('whatsappMessage')),
      external: true,
    },
    { label: t('emailLabel'), value: email, href: `mailto:${email}` },
    ...(linkedin
      ? [{ label: t('linkedinLabel'), value: linkedin.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''), href: linkedin, external: true }]
      : []),
  ];

  return (
    <section className="hm-contact" aria-labelledby="home-contact-heading">
      <div className="dn-container hm-contact__lead">
        <h2 id="home-contact-heading">{t('title')}</h2>
        <p>{t('body')}</p>
      </div>

      <ul className="hm-contact__bar" aria-label={t('channelsLabel')}>
        <li className="hm-contact__main">
          {calendly ? (
            <a href={calendly} target="_blank" rel="noopener noreferrer">
              <span>{t('kicker')}</span>
              <strong>{t('schedule')}</strong>
              <Calendar className="h-5 w-5" aria-hidden="true" />
            </a>
          ) : (
            <Link href="/contact">
              <span>{t('kicker')}</span>
              <strong>{t('discussScope')}</strong>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          )}
        </li>
        {channels.map((channel) => (
          <li key={channel.label}>
            <a
              href={channel.href}
              {...(channel.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            >
              <span>{channel.label}</span>
              <strong>{channel.value}</strong>
              {channel.external ? (
                <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
              ) : (
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              )}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
