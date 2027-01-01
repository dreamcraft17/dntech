export interface HomeStepForm {
  title: string;
  description: string;
}

export interface HomeAdvantageForm {
  title: string;
  description: string;
}

export interface HomePricingForm {
  name: string;
  price: string;
  timeline: string;
  included: string;
}

export interface HomeServiceForm {
  name: string;
  category: string;
  description: string;
}

export interface AboutValueForm {
  title: string;
  description: string;
}

export interface ResourceForm {
  title: string;
  description: string;
  type: string;
  downloadUrl: string;
}

export interface SettingsForm {
  companyName: string;
  tagline: string;
  heroDescription: string;
  companyEmail: string;
  companyPhone: string;
  companyAddress: string;
  businessHours: string;
  calendlyUrl: string;
  linkedinUrl: string;
  crispWebsiteId: string;
  googleAnalyticsId: string;
  seoTitleTemplate: string;
  seoDescriptionTemplate: string;
  termsContent: string;
  privacyContent: string;
  heroTitle: string;
  heroSubtitle: string;
  heroBadges: string[];
  heroSupporting: string;
  heroPrimaryLabel: string;
  heroPrimaryHref: string;
  heroSecondaryLabel: string;
  heroSecondaryHref: string;
  productsTitle: string;
  productsSubtitle: string;
  processSteps: HomeStepForm[];
  advantages: HomeAdvantageForm[];
  pricing: HomePricingForm[];
  defaultServices: HomeServiceForm[];
  aboutStory: string;
  aboutMission: string;
  aboutVision: string;
  founderName: string;
  founderRole: string;
  founderBio: string;
  aboutValues: AboutValueForm[];
  achievements: string[];
  resources: ResourceForm[];
}

export interface SettingsLoadResult {
  form: SettingsForm;
  preservedHomeContent: Record<string, unknown>;
  preservedSocialLinks: Record<string, string>;
}

function asRecord(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return value as Record<string, unknown>;
}

function asText(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function asStringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string');
}

function asObjectList(value: unknown): Record<string, unknown>[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return [];
    return [item as Record<string, unknown>];
  });
}

function ctaField(value: unknown, key: 'label' | 'href'): string {
  return asText(asRecord(value)[key]);
}

function socialLinksFrom(value: unknown): Record<string, string> {
  const record = asRecord(value);
  const links: Record<string, string> = {};
  for (const [key, entry] of Object.entries(record)) {
    if (typeof entry === 'string') links[key] = entry;
  }
  return links;
}

export function emptySettingsForm(): SettingsForm {
  return {
    companyName: '',
    tagline: '',
    heroDescription: '',
    companyEmail: '',
    companyPhone: '',
    companyAddress: '',
    businessHours: '',
    calendlyUrl: '',
    linkedinUrl: '',
    crispWebsiteId: '',
    googleAnalyticsId: '',
    seoTitleTemplate: '',
    seoDescriptionTemplate: '',
    termsContent: '',
    privacyContent: '',
    heroTitle: '',
    heroSubtitle: '',
    heroBadges: [],
    heroSupporting: '',
    heroPrimaryLabel: '',
    heroPrimaryHref: '',
    heroSecondaryLabel: '',
    heroSecondaryHref: '',
    productsTitle: '',
    productsSubtitle: '',
    processSteps: [],
    advantages: [],
    pricing: [],
    defaultServices: [],
    aboutStory: '',
    aboutMission: '',
    aboutVision: '',
    founderName: '',
    founderRole: '',
    founderBio: '',
    aboutValues: [],
    achievements: [],
    resources: [],
  };
}

/** Turn the admin settings payload into ordinary form fields. */
export function settingsFormFromPayload(data: Record<string, unknown>): SettingsLoadResult {
  const home = asRecord(data.homeContent);
  const about = asRecord(data.aboutContent);
  const founder = asRecord(about.founder);
  const social = socialLinksFrom(data.socialLinks);

  const form: SettingsForm = {
    ...emptySettingsForm(),
    companyName: asText(data.companyName),
    tagline: asText(data.tagline),
    heroDescription: asText(data.heroDescription),
    companyEmail: asText(data.companyEmail),
    companyPhone: asText(data.companyPhone),
    companyAddress: asText(data.companyAddress),
    businessHours: asText(data.businessHours),
    calendlyUrl: asText(data.calendlyUrl),
    linkedinUrl: social.linkedin ?? '',
    crispWebsiteId: asText(data.crispWebsiteId),
    googleAnalyticsId: asText(data.googleAnalyticsId),
    seoTitleTemplate: asText(data.seoTitleTemplate),
    seoDescriptionTemplate: asText(data.seoDescriptionTemplate),
    termsContent: asText(data.termsContent),
    privacyContent: asText(data.privacyContent),
    heroTitle: asText(home.heroTitle),
    heroSubtitle: asText(home.heroSubtitle),
    heroBadges: asStringList(home.heroBadges),
    heroSupporting: asText(home.heroSupporting),
    heroPrimaryLabel: ctaField(home.heroPrimaryCta, 'label'),
    heroPrimaryHref: ctaField(home.heroPrimaryCta, 'href'),
    heroSecondaryLabel: ctaField(home.heroSecondaryCta, 'label'),
    heroSecondaryHref: ctaField(home.heroSecondaryCta, 'href'),
    productsTitle: asText(home.productsTitle),
    productsSubtitle: asText(home.productsSubtitle),
    processSteps: asObjectList(home.processSteps).map((step) => ({
      title: asText(step.title),
      description: asText(step.description),
    })),
    advantages: asObjectList(home.advantages).map((item) => ({
      title: asText(item.title),
      description: asText(item.description),
    })),
    pricing: asObjectList(home.pricing).map((plan) => ({
      name: asText(plan.name),
      price: asText(plan.price),
      timeline: asText(plan.timeline),
      included: asStringList(plan.included).join('\n'),
    })),
    defaultServices: asObjectList(home.defaultServices).map((service) => ({
      name: asText(service.name),
      category: asText(service.category),
      description: asText(service.description),
    })),
    aboutStory: asText(about.story),
    aboutMission: asText(about.mission),
    aboutVision: asText(about.vision),
    founderName: asText(founder.name),
    founderRole: asText(founder.role),
    founderBio: asText(founder.bio),
    aboutValues: asObjectList(about.values).map((value) => ({
      title: asText(value.title),
      description: asText(value.description),
    })),
    achievements: asStringList(about.achievements),
    resources: asObjectList(data.resources).map((resource) => ({
      title: asText(resource.title),
      description: asText(resource.description),
      type: asText(resource.type),
      downloadUrl: asText(resource.downloadUrl),
    })),
  };

  return {
    form,
    preservedHomeContent: home,
    preservedSocialLinks: social,
  };
}

function trim(value: string): string {
  return value.trim();
}

function ctaPayload(label: string, href: string): { label: string; href: string } | undefined {
  const nextLabel = trim(label);
  const nextHref = trim(href);
  if (!nextLabel && !nextHref) return undefined;
  return { label: nextLabel, href: nextHref };
}

/**
 * Build the PATCH body. Empty homepage or about fields are sent as empty
 * values so the public page can fall back to its built-in copy. Keys the
 * form does not edit stay on `preservedHomeContent`.
 */
export function settingsPayloadFromForm(
  form: SettingsForm,
  preserved: Pick<SettingsLoadResult, 'preservedHomeContent' | 'preservedSocialLinks'>,
): Record<string, unknown> {
  const socialLinks = { ...preserved.preservedSocialLinks };
  const linkedin = trim(form.linkedinUrl);
  if (linkedin) socialLinks.linkedin = linkedin;
  else delete socialLinks.linkedin;

  const homeContent: Record<string, unknown> = {
    ...preserved.preservedHomeContent,
    heroTitle: trim(form.heroTitle),
    heroSubtitle: trim(form.heroSubtitle),
    heroBadges: form.heroBadges.map(trim).filter(Boolean),
    heroSupporting: trim(form.heroSupporting),
    productsTitle: trim(form.productsTitle),
    productsSubtitle: trim(form.productsSubtitle),
    processSteps: form.processSteps
      .map((step, index) => ({
        step: index + 1,
        title: trim(step.title),
        description: trim(step.description),
      }))
      .filter((step) => step.title && step.description),
    advantages: form.advantages
      .map((item) => ({ title: trim(item.title), description: trim(item.description) }))
      .filter((item) => item.title && item.description),
    pricing: form.pricing
      .map((plan) => ({
        name: trim(plan.name),
        price: trim(plan.price),
        timeline: trim(plan.timeline),
        included: plan.included.split('\n').map(trim).filter(Boolean),
      }))
      .filter((plan) => plan.name && plan.price),
    defaultServices: form.defaultServices
      .map((service) => ({
        name: trim(service.name),
        category: trim(service.category),
        description: trim(service.description),
      }))
      .filter((service) => service.name && service.description),
  };

  const primaryCta = ctaPayload(form.heroPrimaryLabel, form.heroPrimaryHref);
  const secondaryCta = ctaPayload(form.heroSecondaryLabel, form.heroSecondaryHref);
  if (primaryCta) homeContent.heroPrimaryCta = primaryCta;
  else delete homeContent.heroPrimaryCta;
  if (secondaryCta) homeContent.heroSecondaryCta = secondaryCta;
  else delete homeContent.heroSecondaryCta;

  const founderName = trim(form.founderName);
  const aboutContent: Record<string, unknown> = {
    story: trim(form.aboutStory),
    mission: trim(form.aboutMission),
    vision: trim(form.aboutVision),
    values: form.aboutValues
      .map((value) => ({ title: trim(value.title), description: trim(value.description) }))
      .filter((value) => value.title && value.description),
    achievements: form.achievements.map(trim).filter(Boolean),
  };
  if (founderName) {
    aboutContent.founder = {
      name: founderName,
      role: trim(form.founderRole),
      bio: trim(form.founderBio),
    };
  }

  return {
    companyName: trim(form.companyName),
    tagline: trim(form.tagline),
    heroDescription: trim(form.heroDescription),
    companyEmail: trim(form.companyEmail),
    companyPhone: trim(form.companyPhone),
    companyAddress: trim(form.companyAddress),
    businessHours: trim(form.businessHours),
    calendlyUrl: trim(form.calendlyUrl),
    crispWebsiteId: trim(form.crispWebsiteId),
    googleAnalyticsId: trim(form.googleAnalyticsId),
    seoTitleTemplate: trim(form.seoTitleTemplate),
    seoDescriptionTemplate: trim(form.seoDescriptionTemplate),
    termsContent: form.termsContent,
    privacyContent: form.privacyContent,
    socialLinks,
    homeContent,
    aboutContent,
    resources: form.resources
      .map((resource) => ({
        title: trim(resource.title),
        description: trim(resource.description),
        type: trim(resource.type),
        downloadUrl: trim(resource.downloadUrl),
      }))
      .filter((resource) => resource.title),
  };
}
