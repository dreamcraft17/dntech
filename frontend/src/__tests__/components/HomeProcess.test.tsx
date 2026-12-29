import { render, screen } from '@testing-library/react';
import { HomeProcess, chartPosition } from '@/components/homepage/HomeProcess';
import type { HomeStep } from '@/lib/homepage-content';

import { NextIntlClientProvider } from 'next-intl';
import messages from '@/messages/id/home.json';

function renderIntl(ui: React.ReactElement) {
  return render(
    <NextIntlClientProvider locale="id" messages={messages}>
      {ui}
    </NextIntlClientProvider>,
  );
}


const steps: HomeStep[] = [
  { step: 1, title: 'Hubungi Kami', description: 'Konsultasi awal gratis.' },
  { step: 2, title: 'Scope & Quote', description: 'Kami buat proposal.' },
  { step: 3, title: 'Kick-off', description: 'Development dimulai.' },
];

describe('chartPosition', () => {
  it.each([1, 2, 3, 4, 5, 6, 8])('keeps bars and notes inside 12 columns for %i steps', (total) => {
    for (let index = 0; index < total; index += 1) {
      const { bar, note } = chartPosition(index, total);
      expect(bar).toBeGreaterThanOrEqual(1);
      expect(bar + 2).toBeLessThanOrEqual(12);
      expect(note).toBeGreaterThanOrEqual(1);
      expect(note + 3).toBeLessThanOrEqual(12);
      expect(note > bar + 2 || note + 3 < bar).toBe(true);
    }
  });
});

describe('HomeProcess', () => {
  it('renders every step, in order, with its number and description', () => {
    renderIntl(<HomeProcess steps={steps} />);

    const headings = screen.getAllByRole('heading', { level: 3 });
    expect(headings.map((h) => h.textContent)).toEqual([
      'Hubungi Kami',
      'Scope & Quote',
      'Kick-off',
    ]);

    expect(screen.getByText('Konsultasi awal gratis.')).toBeInTheDocument();
    expect(screen.getByText('Kami buat proposal.')).toBeInTheDocument();
    expect(screen.getByText('Development dimulai.')).toBeInTheDocument();

    // Step numbers are shown as visible badges next to each title, with a
    // translated "Langkah n" label alongside them.
    expect(screen.getByText('01')).toBeInTheDocument();
    expect(screen.getByText('02')).toBeInTheDocument();
    expect(screen.getByText('03')).toBeInTheDocument();
    expect(screen.getByText('Langkah 1')).toBeInTheDocument();
    expect(screen.getByText('Langkah 2')).toBeInTheDocument();
    expect(screen.getByText('Langkah 3')).toBeInTheDocument();
  });

  it('does not crash when given an empty steps list', () => {
    renderIntl(<HomeProcess steps={[]} />);

    expect(screen.queryAllByRole('heading', { level: 3 })).toHaveLength(0);
    expect(
      screen.getByRole('heading', { name: 'Dari obrolan pertama sampai sistemnya dipakai tim Anda' }),
    ).toBeInTheDocument();
  });
});
