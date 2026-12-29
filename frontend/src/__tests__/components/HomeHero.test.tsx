import { render, screen } from '@testing-library/react';
import { HomeHero } from '@/components/homepage/HomeHero';
import { resolveHomeContent } from '@/lib/homepage-content';

import { NextIntlClientProvider } from 'next-intl';
import messages from '@/messages/id/home.json';

function renderIntl(ui: React.ReactElement) {
  return render(
    <NextIntlClientProvider locale="id" messages={messages}>
      {ui}
    </NextIntlClientProvider>,
  );
}


describe('HomeHero', () => {
  it('leads with the headline and both calls to action, without imagery', () => {
    renderIntl(<HomeHero content={resolveHomeContent({})} />);

    const section = screen.getByRole('heading', { level: 1 }).closest('section');
    expect(section?.querySelectorAll('img').length).toBe(0);
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Bisnis Makin Tumbuh, Sistem Jangan Ikut Berantakan',
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Konsultasi Gratis/ })).toHaveAttribute(
      'href',
      '/id/contact',
    );
    expect(screen.getByRole('link', { name: 'Lihat Produk' })).toHaveAttribute(
      'href',
      '/id/products',
    );
    expect(screen.getAllByText(/DN Tech/).length).toBeGreaterThan(0);
  });
});
