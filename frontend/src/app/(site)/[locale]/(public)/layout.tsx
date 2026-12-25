import { Header } from '@/components/common/Header';
import { Footer } from '@/components/common/Footer';
import { SkipToContent } from '@/components/common/SkipToContent';
import { PageTracker } from '@/components/common/PageTracker';
import { StickyCTA } from '@/components/layout/StickyCTA';
import { CrispChatLoader } from '@/components/interactive/CrispChatLoader';
import { ExitIntentModalLoader } from '@/components/interactive/ExitIntentModalLoader';
// import { AIChatbot } from '@/components/interactive/AIChatbot';
import {
  JsonLd,
  buildOrganizationSchema,
  buildLocalBusinessSchema,
  buildWebsiteSchema,
  buildProfessionalServiceSchema,
} from '@/components/seo/JsonLd';
import { getPublicSettings } from '@/lib/settings';
import { SiteEpicProvider } from '@/components/motion/SiteEpicProvider';

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const settings = await getPublicSettings();

  return (
    <div className="public-shell public-shell--v4 public-shell--epic min-h-screen">
      <SiteEpicProvider />
      <JsonLd data={buildOrganizationSchema(settings)} />
      <JsonLd data={buildLocalBusinessSchema(settings)} />
      <JsonLd data={buildWebsiteSchema(settings)} />
      <JsonLd data={buildProfessionalServiceSchema(settings)} />
      <SkipToContent />
      <PageTracker />
      <Header />
      <main id="main-content" className="flex-1 pb-16 md:pb-0">
        {children}
      </main>
      <Footer
        companyName={settings.companyName}
        tagline={settings.tagline}
        companyEmail={settings.companyEmail}
        companyPhone={settings.companyPhone}
        companyAddress={settings.companyAddress}
      />
      <StickyCTA />
      <ExitIntentModalLoader />
      <CrispChatLoader crispWebsiteId={settings.crispWebsiteId} />
      {/* dnMate disembunyikan sementara; aktifkan lagi dengan membuka komentar di bawah */}
      {/* <AIChatbot /> */}
    </div>
  );
}
