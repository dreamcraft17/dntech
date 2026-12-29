'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Plus, Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { getApiUrl } from '@/lib/api';
import type { Faq } from '@/types';
import { Link } from '@/i18n/navigation';
import { PageEndCta } from '@/components/layout/PageEndCta';

interface FaqResult {
  faqs: Faq[];
  failed: boolean;
}

export default function FaqPage() {
  const t = useTranslations('pages');
  const searchParams = useSearchParams();
  // null until the first response, so the empty message never flashes while loading.
  const [result, setResult] = useState<FaqResult | null>(null);
  const urlQuery = searchParams.get('search')?.trim() ?? '';
  const [search, setSearch] = useState(urlQuery);
  const [category, setCategory] = useState('');

  // Re-sync when ?search= changes (e.g. header search while already on /faq).
  // Adjusting state during render, not in an effect: no extra render pass.
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery);
  if (urlQuery !== prevUrlQuery) {
    setPrevUrlQuery(urlQuery);
    if (urlQuery) setSearch(urlQuery);
  }

  useEffect(() => {
    // A slow response for an older term must not replace a newer one.
    let current = true;
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    fetch(getApiUrl(`/faq?${params}`))
      .then((r) => r.json())
      .then((json) => {
        if (!current) return;
        const ok = Array.isArray(json.data);
        setResult({ faqs: ok ? json.data : [], failed: !ok });
      })
      .catch(() => {
        if (current) setResult({ faqs: [], failed: true });
      });
    return () => {
      current = false;
    };
  }, [search]);

  // Site search links to /faq#<id>. The entry only exists once the list has loaded.
  const loaded = result !== null;
  useEffect(() => {
    if (!loaded || !window.location.hash) return;
    const target = document.getElementById(window.location.hash.slice(1));
    if (target instanceof HTMLDetailsElement) {
      target.open = true;
      target.scrollIntoView();
    }
  }, [loaded]);

  const faqs = result?.faqs ?? [];
  // Topics come from every match, so picking one never hides the others.
  const topics = [...new Set(faqs.map((faq) => faq.category))].map((name) => ({
    name,
    items: faqs.filter((faq) => faq.category === name),
  }));
  const activeTopic = topics.find((topic) => topic.name === category);
  const groups = activeTopic ? [activeTopic] : topics;

  return (
    <div className="dn-catalog">
      <header className="dn-catalog__intro">
        <p className="dn-kicker">{t('faq.kicker')}</p>
        <h1 className="dn-display">{t('faq.title')}</h1>
        <p className="dn-lead">{t('faq.description')}</p>
      </header>

      <section className="dn-catalog__body dn-help" aria-label={t('faq.kicker')}>
        <div className="dn-help__tools">
          <div className="dn-help__search">
            <Search aria-hidden="true" />
            <input
              type="search"
              placeholder={t('faq.searchPlaceholder')}
              aria-label={t('faq.searchLabel')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {topics.length > 1 && (
            <div className="dn-help__topics" role="group" aria-label={t('faq.topicsLabel')}>
              <button type="button" aria-pressed={!activeTopic} onClick={() => setCategory('')}>
                <span>{t('faq.allCategories')}</span> <small>{faqs.length}</small>
              </button>
              {topics.map((topic) => (
                <button
                  key={topic.name}
                  type="button"
                  aria-pressed={topic === activeTopic}
                  onClick={() => setCategory(topic.name)}
                >
                  <span>{topic.name}</span> <small>{topic.items.length}</small>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="dn-help__answers" aria-busy={!loaded}>
          {groups.map((group) => (
            <div key={group.name} className="dn-help__group">
              {topics.length > 1 && <h2>{group.name}</h2>}
              {group.items.map((faq) => (
                <details key={faq.id} id={faq.id}>
                  <summary>
                    {faq.question}
                    <Plus aria-hidden="true" />
                  </summary>
                  <p>{faq.answer}</p>
                </details>
              ))}
            </div>
          ))}

          {loaded && faqs.length === 0 && (
            <p className="dn-help__empty" role="status">
              {result.failed ? t('faq.loadFailed') : t('faq.empty')}{' '}
              <Link href="/contact">{t('faq.emptyLink')}</Link>
            </p>
          )}
        </div>
      </section>

      <PageEndCta />
    </div>
  );
}
