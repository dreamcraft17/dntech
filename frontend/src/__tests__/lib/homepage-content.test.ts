import { DEFAULT_ADVANTAGES, resolveHomeContent } from '@/lib/homepage-content';

describe('homepage-content', () => {
  it('avoids traction inflation in default advantages', () => {
    const techStack = DEFAULT_ADVANTAGES.find((item) => item.title === 'Tech Stack Modern');
    expect(techStack).toBeDefined();
    expect(techStack?.description).not.toMatch(/ratusan|jutaan user/i);
    expect(techStack?.description).toMatch(/first-party|SaaS/i);
  });

  it('resolves hero CTAs from CMS with code defaults as fallback', () => {
    const defaults = resolveHomeContent({});
    expect(defaults.heroPrimaryCta).toEqual({
      label: 'Konsultasi Gratis — 30 Menit',
      href: '/contact',
    });
    expect(defaults.heroSecondaryCta).toEqual({
      label: 'Lihat Produk',
      href: '/products',
    });

    const cms = resolveHomeContent({
      homeContent: {
        heroPrimaryCta: { label: 'Jadwalkan Demo', href: '/quiz' },
      },
    });
    expect(cms.heroPrimaryCta).toEqual({ label: 'Jadwalkan Demo', href: '/quiz' });
    expect(cms.heroSecondaryCta.href).toBe('/products');
  });

  it('resolves products section copy without first-party jargon or unproven trial claims', () => {
    const defaults = resolveHomeContent({});
    expect(defaults.productsTitle).toBe('Software yang kami bangun sendiri');
    expect(defaults.productsSubtitle).toMatch(/HRIS/);
    expect(defaults.productsSubtitle).toMatch(/ERP/);
    expect(defaults.productsTitle).not.toMatch(/first-party/i);
    expect(defaults.productsSubtitle).not.toMatch(/kartu kredit|10x/i);

    const cms = resolveHomeContent({
      homeContent: {
        productsTitle: 'Katalog produk',
        productsSubtitle: 'HRIS dan ERP dari operasional kami.',
      },
    });
    expect(cms.productsTitle).toBe('Katalog produk');
    expect(cms.productsSubtitle).toBe('HRIS dan ERP dari operasional kami.');
  });

  it('numbers CMS process steps that were saved without a step field', () => {
    const cms = resolveHomeContent({
      homeContent: {
        processSteps: [
          { title: 'Hubungi', description: 'Kirim pesan.' },
          { title: 'Scope', description: 'Tulis proposal.' },
        ],
      },
    });

    expect(cms.processSteps).toEqual([
      { step: 1, title: 'Hubungi', description: 'Kirim pesan.' },
      { step: 2, title: 'Scope', description: 'Tulis proposal.' },
    ]);
  });
});
