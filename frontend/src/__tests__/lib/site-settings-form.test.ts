import {
  settingsFormFromPayload,
  settingsPayloadFromForm,
} from '@/lib/site-settings-form';

describe('site settings form', () => {
  it('loads structured settings into ordinary fields', () => {
    const loaded = settingsFormFromPayload({
      companyName: 'DN Tech',
      socialLinks: { linkedin: 'https://linkedin.com/company/dntech', instagram: 'https://instagram.com/dntech' },
      homeContent: {
        heroTitle: 'Judul baru',
        heroBadges: ['Website', 'Aplikasi'],
        heroPrimaryCta: { label: 'Hubungi', href: '/contact' },
        processSteps: [{ step: 1, title: 'Hubungi', description: 'Kirim pesan.' }],
        pricing: [{ name: 'Custom', price: 'Rp 25 juta', included: ['Design', 'Development'] }],
        techStack: [{ category: 'Frontend', items: ['React'] }],
      },
      aboutContent: {
        story: 'Studio.',
        founder: { name: 'Dozer', role: 'Founder', bio: 'Menulis kode.' },
        values: [{ title: 'Jelas', description: 'Scope tertulis.' }],
        achievements: ['2017'],
      },
      resources: [{ title: 'Checklist', type: 'PDF', downloadUrl: '/files/a.pdf' }],
    });

    expect(loaded.form.heroTitle).toBe('Judul baru');
    expect(loaded.form.heroBadges).toEqual(['Website', 'Aplikasi']);
    expect(loaded.form.heroPrimaryLabel).toBe('Hubungi');
    expect(loaded.form.processSteps).toEqual([{ title: 'Hubungi', description: 'Kirim pesan.' }]);
    expect(loaded.form.pricing[0].included).toBe('Design\nDevelopment');
    expect(loaded.form.linkedinUrl).toBe('https://linkedin.com/company/dntech');
    expect(loaded.form.founderName).toBe('Dozer');
    expect(loaded.preservedHomeContent.techStack).toEqual([{ category: 'Frontend', items: ['React'] }]);
  });

  it('saves form fields back as structured settings the public site can read', () => {
    const loaded = settingsFormFromPayload({
      socialLinks: { instagram: 'https://instagram.com/dntech' },
      homeContent: { techStack: [{ category: 'Frontend', items: ['React'] }] },
    });
    loaded.form.heroTitle = '  Sistem rapi  ';
    loaded.form.heroBadges = ['Website', '  '];
    loaded.form.processSteps = [{ title: 'Hubungi', description: 'Kirim pesan.' }];
    loaded.form.pricing = [{ name: 'Custom', price: 'Rp 25 juta', timeline: '1 bulan', included: 'Design\n\nTesting' }];
    loaded.form.linkedinUrl = 'https://linkedin.com/company/dntech';
    loaded.form.resources = [{ title: 'Checklist', description: '', type: 'PDF', downloadUrl: '/a.pdf' }];
    loaded.form.founderName = 'Dozer';
    loaded.form.aboutValues = [{ title: 'Jelas', description: 'Scope tertulis.' }];

    const payload = settingsPayloadFromForm(loaded.form, loaded);

    expect(payload.homeContent).toMatchObject({
      heroTitle: 'Sistem rapi',
      heroBadges: ['Website'],
      techStack: [{ category: 'Frontend', items: ['React'] }],
      processSteps: [{ step: 1, title: 'Hubungi', description: 'Kirim pesan.' }],
      pricing: [{ name: 'Custom', price: 'Rp 25 juta', timeline: '1 bulan', included: ['Design', 'Testing'] }],
    });
    expect(payload.socialLinks).toEqual({
      instagram: 'https://instagram.com/dntech',
      linkedin: 'https://linkedin.com/company/dntech',
    });
    expect(payload.aboutContent).toMatchObject({
      founder: { name: 'Dozer', role: '', bio: '' },
      values: [{ title: 'Jelas', description: 'Scope tertulis.' }],
    });
    expect(payload.resources).toEqual([
      { title: 'Checklist', description: '', type: 'PDF', downloadUrl: '/a.pdf' },
    ]);
  });
});
