import type { ReactNode } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import FaqPage from '@/app/(site)/[locale]/(public)/faq/page';
import enPages from '@/messages/en/pages.json';

let mockQuery = new URLSearchParams();

jest.mock('next/navigation', () => ({
  useSearchParams: () => mockQuery,
}));

jest.mock('@/i18n/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

jest.mock('@/components/layout/PageEndCta', () => ({ PageEndCta: () => null }));

const fetchMock = jest.fn();

function renderFaq() {
  return render(
    <NextIntlClientProvider locale="en" messages={enPages}>
      <FaqPage />
    </NextIntlClientProvider>,
  );
}

function requestedSearch(callIndex: number) {
  const url = String(fetchMock.mock.calls[callIndex][0]);
  return new URL(url, 'http://localhost').searchParams.get('search');
}

describe('FaqPage search from URL', () => {
  beforeEach(() => {
    mockQuery = new URLSearchParams();
    fetchMock.mockReset();
    fetchMock.mockResolvedValue({ json: async () => ({ data: [] }) });
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  it('starts with the ?search= term and queries the API with it on the first fetch', async () => {
    mockQuery = new URLSearchParams('search=  pricing  ');
    renderFaq();

    expect(screen.getByRole('searchbox', { name: 'Search frequently asked questions' })).toHaveValue('pricing');
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(requestedSearch(0)).toBe('pricing');
  });

  it('starts empty and does not send a search filter when there is no ?search=', async () => {
    renderFaq();

    expect(screen.getByRole('searchbox')).toHaveValue('');
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(requestedSearch(0)).toBeNull();
  });

  it('follows a new ?search= value while the page stays mounted', async () => {
    mockQuery = new URLSearchParams('search=hris');
    const view = renderFaq();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    mockQuery = new URLSearchParams('search=payroll');
    view.rerender(
      <NextIntlClientProvider locale="en" messages={enPages}>
        <FaqPage />
      </NextIntlClientProvider>,
    );

    expect(screen.getByRole('searchbox')).toHaveValue('payroll');
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(requestedSearch(1)).toBe('payroll');
  });
});

describe('FaqPage list', () => {
  const data = [
    { id: 'q1', question: 'What does it cost?', answer: 'It depends.', category: 'Pricing' },
    { id: 'q2', question: 'How long does it take?', answer: 'Months.', category: 'Process' },
  ];

  beforeEach(() => {
    mockQuery = new URLSearchParams();
    window.location.hash = '';
    fetchMock.mockReset();
    fetchMock.mockResolvedValue({ json: async () => ({ data }) });
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  it('keeps every topic available after one is picked', async () => {
    renderFaq();
    fireEvent.click(await screen.findByRole('button', { name: /Pricing/ }));

    expect(screen.getByText('What does it cost?')).toBeInTheDocument();
    expect(screen.queryByText('How long does it take?')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Process/ })).toBeInTheDocument();
  });

  it('opens the question named in the URL hash', async () => {
    const scrollIntoView = jest.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    window.location.hash = '#q2';
    renderFaq();

    const question = await screen.findByText('How long does it take?');
    await waitFor(() => expect(question.closest('details')).toHaveAttribute('open'));
    expect(screen.getByText('What does it cost?').closest('details')).not.toHaveAttribute('open');
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });

  it('shows the empty message only after the response arrives', async () => {
    fetchMock.mockResolvedValue({ json: async () => ({ data: [] }) });
    renderFaq();

    expect(screen.queryByText(/No FAQs matched/)).not.toBeInTheDocument();
    expect(await screen.findByText(/No FAQs matched/)).toBeInTheDocument();
  });

  it('says so when the questions could not be loaded', async () => {
    fetchMock.mockRejectedValue(new Error('offline'));
    renderFaq();

    expect(await screen.findByText(/could not be loaded/)).toBeInTheDocument();
  });
});
