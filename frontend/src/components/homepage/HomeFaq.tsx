import { useTranslations } from 'next-intl';
import { ChevronDown } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { SectionHeading } from '@/components/homepage/SectionHeading';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

interface HomeFaqProps {
  items: FaqItem[];
}

export function HomeFaq({ items }: HomeFaqProps) {
  const t = useTranslations('home.faq');
  return (
    <section className="home-section-alt home-section--faq v5-band v5-band--sheet" id="faq">
      <div className="dn-container v5-index">
        <SectionHeading
          kicker={t('kicker')}
          title={t('title')}
          reveal
          className="v5-index__rail"
        />
        <div>
          <div className="v5-faq">
            {items.map((faq, index) => (
              <details key={faq.id} className="group">
                <summary>
                  <span className="v5-faq__n">{String(index + 1).padStart(2, '0')}</span>
                  <span className="v5-faq__q">{faq.question}</span>
                  <ChevronDown className="h-5 w-5 shrink-0 text-[var(--muted)] transition-transform group-open:rotate-180" />
                </summary>
                <div className="v5-faq__a">{faq.answer}</div>
              </details>
            ))}
          </div>
          <p className="v5-faq-foot">
            {t('moreQuestions')}{' '}
            <Link href="/faq">{t('allFaqLink')}</Link> {t('or')}{' '}
            <Link href="/contact">{t('contactLink')}</Link>.
          </p>
        </div>
      </div>
    </section>
  );
}
