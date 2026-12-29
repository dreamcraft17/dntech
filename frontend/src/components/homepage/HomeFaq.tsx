import { useTranslations } from 'next-intl';
import { Plus } from 'lucide-react';
import { Link } from '@/i18n/navigation';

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
  const half = Math.ceil(items.length / 2);
  // Two independent stacks, so opening an answer never moves the other column.
  const columns = [items.slice(0, half), items.slice(half)].filter((column) => column.length > 0);

  return (
    <section className="hm-faq scroll-mt-20" id="faq" aria-labelledby="faq-heading">
      <div className="dn-container">
        <header className="hm-head">
          <h2 id="faq-heading">{t('title')}</h2>
          <div className="hm-head__aside">
            <p>
              {t('moreQuestions')} <Link href="/faq">{t('allFaqLink')}</Link> {t('or')}{' '}
              <Link href="/contact">{t('contactLink')}</Link>.
            </p>
          </div>
        </header>

        <div className="hm-faq__columns">
          {columns.map((column) => (
            <div key={column[0].id}>
              {column.map((faq) => (
                <details key={faq.id}>
                  <summary>
                    {faq.question}
                    <Plus className="h-5 w-5" aria-hidden="true" />
                  </summary>
                  <p>{faq.answer}</p>
                </details>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
