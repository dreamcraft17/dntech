import { useTranslations } from 'next-intl';
import { Mail, MessageCircle, MapPin } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { FooterBrand } from '@/components/layout/FooterBrand';
import { resolveCompanyPhone, whatsAppUrl } from '@/lib/contact-links';

const companyLinks = [
  { href: '/about', key: 'about' },
  { href: '/team', key: 'team' },
  { href: '/careers', key: 'careers' },
  { href: '/contact', key: 'contact' },
] as const;

const offerLinks = [
  { href: '/products', key: 'products' },
  { href: '/services', key: 'services' },
  { href: '/quiz', key: 'quiz' },
] as const;

const proofLinks = [
  { href: '/case-studies', key: 'caseStudies' },
  { href: '/portfolio', key: 'portfolio' },
  { href: '/testimonials', key: 'testimonials' },
] as const;

const resourceLinks = [
  { href: '/blog', key: 'blog' },
  { href: '/resources', key: 'guides' },
  { href: '/faq', key: 'faq' },
] as const;

const legalLinks = [
  { href: '/terms', key: 'terms' },
  { href: '/privacy', key: 'privacy' },
] as const;

interface FooterProps {
  companyName?: string;
  tagline?: string;
  companyEmail?: string;
  companyPhone?: string;
  companyAddress?: string;
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-7 items-center rounded-sm text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a1628]"
    >
      {children}
    </Link>
  );
}

function FooterColumn({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <h2>{title}</h2>
      {children}
    </div>
  );
}

export function Footer({
  tagline,
  companyEmail,
  companyPhone,
  companyAddress,
}: FooterProps) {
  const t = useTranslations('footer');
  const whatsapp = resolveCompanyPhone(companyPhone);

  const contactItems = [
    companyEmail ? { icon: Mail, value: companyEmail, href: `mailto:${companyEmail}` } : null,
    {
      icon: MessageCircle,
      value: whatsapp,
      href: whatsAppUrl(whatsapp),
      external: true,
    },
    companyAddress ? { icon: MapPin, value: companyAddress } : null,
  ].filter(Boolean) as {
    icon: typeof Mail;
    value: string;
    href?: string;
    external?: boolean;
  }[];

  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__main">
          <div className="site-footer__brand">
            <FooterBrand />
            <p className="site-footer__tagline text-sm leading-relaxed">
              {tagline || t('defaultTagline')}
            </p>
            <Link
              href="/contact"
              className="site-footer__cta inline-flex min-h-9 shrink-0 items-center justify-center px-4 py-1.5 text-sm font-semibold transition-colors"
            >
              {t('cta')}
            </Link>
          </div>

          <nav
            className="site-footer__nav grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:grid-cols-5"
            aria-label={t('navAria')}
          >
            <FooterColumn title={t('columns.company')}>
              <ul className="mt-1 flex flex-col">
                {companyLinks.map((link) => (
                  <li key={link.href}>
                    <FooterLink href={link.href}>{t(`links.${link.key}`)}</FooterLink>
                  </li>
                ))}
              </ul>
            </FooterColumn>

            <FooterColumn title={t('columns.offer')}>
              <ul className="mt-1 flex flex-col">
                {offerLinks.map((link) => (
                  <li key={link.href}>
                    <FooterLink href={link.href}>{t(`links.${link.key}`)}</FooterLink>
                  </li>
                ))}
              </ul>
            </FooterColumn>

            <FooterColumn title={t('columns.proof')}>
              <ul className="mt-1 flex flex-col">
                {proofLinks.map((link) => (
                  <li key={link.href}>
                    <FooterLink href={link.href}>{t(`links.${link.key}`)}</FooterLink>
                  </li>
                ))}
              </ul>
            </FooterColumn>

            <FooterColumn title={t('columns.resources')}>
              <ul className="mt-1 flex flex-col">
                {resourceLinks.map((link) => (
                  <li key={link.href}>
                    <FooterLink href={link.href}>{t(`links.${link.key}`)}</FooterLink>
                  </li>
                ))}
              </ul>
            </FooterColumn>

            <FooterColumn title={t('columns.contact')} className="col-span-2 lg:col-span-1">
              <ul className="mt-1 flex flex-col">
                {contactItems.map(({ icon: Icon, value, href, external }) => (
                  <li key={value}>
                    <div className="site-footer__contact flex min-h-7 items-center gap-2 text-sm">
                      <Icon className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                      {href ? (
                        <a
                          href={href}
                          {...(external
                            ? { target: '_blank', rel: 'noopener noreferrer' }
                            : {})}
                          className="rounded-sm transition-colors hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                        >
                          {external ? t('whatsapp', { value }) : value}
                        </a>
                      ) : (
                        <span>{value}</span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </FooterColumn>
          </nav>
        </div>

        <div className="site-footer__bar site-footer__rule flex flex-col items-start justify-between gap-2 border-t sm:flex-row sm:items-center">
          <p className="site-footer__copy text-sm">
            {t('copyright', { year: String(new Date().getFullYear()) })}
          </p>
          <div className="flex flex-wrap gap-4">
            {legalLinks.map((link) => (
              <FooterLink key={link.href} href={link.href}>
                {t(`links.${link.key}`)}
              </FooterLink>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
