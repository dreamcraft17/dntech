import { render, screen } from '@testing-library/react';
import { HomeServices, firstSentence } from '@/components/homepage/HomeServices';
import type { Service } from '@/types';
import type { HomeServiceCard } from '@/lib/homepage-content';

import { NextIntlClientProvider } from 'next-intl';
import messages from '@/messages/id/home.json';

function renderIntl(ui: React.ReactElement) {
  return render(
    <NextIntlClientProvider locale="id" messages={messages}>
      {ui}
    </NextIntlClientProvider>,
  );
}


function service(partial: Partial<Service> & Pick<Service, 'id' | 'name' | 'slug'>): Service {
  return {
    description: `${partial.name} description`,
    ...partial,
  };
}

const defaults: HomeServiceCard[] = [
  { name: 'Web App Development', description: 'Dashboard dan web application.' },
  { name: 'Mobile App Development', description: 'Aplikasi iOS & Android.' },
];

describe('firstSentence', () => {
  it('keeps only the opening sentence of a long CMS description', () => {
    expect(
      firstSentence('Kami membuat aplikasi Point of Sale (PoS) v2.0 untuk kafe. Sebagai penyedia jasa, kami paham.'),
    ).toBe('Kami membuat aplikasi Point of Sale (PoS) v2.0 untuk kafe.');
  });

  it('returns text without a sentence break unchanged', () => {
    expect(firstSentence(' Dashboard dan portal ')).toBe('Dashboard dan portal');
  });
});

describe('HomeServices', () => {
  it('renders services from real API data and links each card to its slug', () => {
    const services = [
      service({ id: '1', name: 'Web App Development', slug: 'web-app-development' }),
      service({ id: '2', name: 'Mobile App Development', slug: 'mobile-app-development' }),
    ];

    renderIntl(<HomeServices services={services} defaults={defaults} />);

    expect(
      screen.getByRole('heading', { name: 'Butuh website, aplikasi, atau sistem internal?' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Web App Development/ }),
    ).toHaveAttribute('href', '/id/services/web-app-development');
    expect(
      screen.getByRole('link', { name: /Mobile App Development/ }),
    ).toHaveAttribute('href', '/id/services/mobile-app-development');
  });

  it('falls back to the default service cards when the API list is empty', () => {
    renderIntl(<HomeServices services={[]} defaults={defaults} />);

    expect(screen.getByText('Web App Development')).toBeInTheDocument();
    expect(screen.getByText('Dashboard dan web application.')).toBeInTheDocument();
    expect(screen.getByText('Mobile App Development')).toBeInTheDocument();

    // Default cards have no slug, so they render as plain (non-link) cards.
    expect(screen.queryByRole('link', { name: /Web App Development/ })).not.toBeInTheDocument();
  });

  it('always links to the full services listing', () => {
    renderIntl(<HomeServices services={[]} defaults={defaults} />);
    expect(screen.getByRole('link', { name: /Lihat seluruh layanan/ })).toHaveAttribute(
      'href',
      '/id/services',
    );
  });

  it('uses an editorial list without generic repeated learn-more labels', () => {
    const services = [
      service({ id: '1', name: 'Web App Development', slug: 'web-app-development' }),
      service({ id: '2', name: 'Mobile App Development', slug: 'mobile-app-development' }),
    ];

    renderIntl(<HomeServices services={services} defaults={defaults} />);

    expect(screen.queryByText('Pelajari lebih lanjut')).not.toBeInTheDocument();
    expect(screen.getByRole('list')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });
});
