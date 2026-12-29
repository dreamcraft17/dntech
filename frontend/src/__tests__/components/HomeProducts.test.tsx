import { render, screen } from '@testing-library/react';
import {
  HomeProducts,
  pickHomepageProducts,
} from '@/components/homepage/HomeProducts';
import type { Product } from '@/types';

import { NextIntlClientProvider } from 'next-intl';
import messages from '@/messages/id/home.json';

function renderIntl(ui: React.ReactElement) {
  return render(
    <NextIntlClientProvider locale="id" messages={messages}>
      {ui}
    </NextIntlClientProvider>,
  );
}


function product(partial: Partial<Product> & Pick<Product, 'id' | 'name' | 'slug'>): Product {
  return {
    description: `${partial.name} description`,
    ...partial,
  };
}

describe('pickHomepageProducts', () => {
  it('prefers the featured product and lists the rest compactly', () => {
    const products = [
      product({ id: '2', name: 'dnCore', slug: 'dncore' }),
      product({ id: '1', name: 'dnPeople', slug: 'dnpeople', featured: true }),
    ];
    const { featured, rest } = pickHomepageProducts(products);
    expect(featured?.slug).toBe('dnpeople');
    expect(rest.map((item) => item.slug)).toEqual(['dncore']);
  });
});

describe('HomeProducts', () => {
  it('renders one linked panel per product with the featured product first', () => {
    renderIntl(
      <HomeProducts
        products={[
          product({
            id: '1',
            name: 'dnPeople',
            slug: 'dnpeople',
            featured: true,
            category: 'HRIS',
            tagline: 'HRIS',
          }),
          product({ id: '2', name: 'dnCore', slug: 'dncore', tagline: 'ERP' }),
        ]}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Software yang kami bangun sendiri' })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'dnPeople',
      'dnCore',
    ]);
    expect(screen.getByRole('link', { name: /Lihat dnPeople/ })).toHaveAttribute(
      'href',
      '/id/products/dnpeople',
    );
    expect(screen.getByRole('link', { name: /dnCore/ })).toHaveAttribute('href', '/id/products/dncore');
    expect(screen.queryByText('★')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Semua produk' })).toHaveAttribute('href', '/id/products');
  });
});
