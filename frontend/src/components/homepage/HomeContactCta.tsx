import { useTranslations } from 'next-intl';
import { Mail, MessageCircle, Calendar } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/Button';
import { resolveCompanyPhone, whatsAppUrl } from '@/lib/contact-links';
import type { PublicSettings } from '@/lib/settings';

interface HomeContactCtaProps {
  settings: PublicSettings;
}

export function HomeContactCta({ settings }: HomeContactCtaProps) {
  const t = useTranslations('home.contactCta');
  const email = settings.companyEmail || 'info@dntech.id';
  const whatsapp = resolveCompanyPhone(settings.companyPhone);
  const linkedin = settings.socialLinks?.linkedin;
  const calendly = settings.calendlyUrl;

  return (
    <section className="home-section home-section--contact v5-band v5-band--navy">
      <div className="dn-container v5-contact">
        <div>
          <h2 className="epic-reveal">{t('title')}</h2>
          <p className="v5-contact__body epic-reveal">{t('body')}</p>
        </div>

        <div className="v5-contact__panel">
          {calendly ? (
            <a
              href={calendly}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 border border-[var(--accent)] bg-[var(--accent)] px-6 py-3 text-base font-semibold text-[var(--primary)]"
            >
              <Calendar className="h-4 w-4" />
              {t('schedule')}
            </a>
          ) : (
            <Button href="/contact" size="lg" variant="inverse" className="w-full">
              {t('discussScope')}
            </Button>
          )}

          <div className="v5-contact__channels">
            <a href={`mailto:${email}`}>
              <Mail className="h-4 w-4" />
              {email}
            </a>
            <a href={whatsAppUrl(whatsapp, t('whatsappMessage'))} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {t('whatsappLabel', { phone: whatsapp })}
            </a>
            {linkedin && (
              <a href={linkedin} target="_blank" rel="noopener noreferrer">
                <span className="h-4 w-4 text-xs font-bold">in</span>
                LinkedIn
              </a>
            )}
          </div>

          <p className="v5-contact__foot">
            {t('orGoTo')} <Link href="/contact">{t('contactPage')}</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
