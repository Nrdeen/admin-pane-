import { useEffect, useMemo, useState } from 'react';
import { MaraiAdminShell } from '../src/components/admin/marai/MaraiAdminShell';
import { SiteCustomizationProvider } from '../src/lib/site-customization-context';
import type { AdminSection } from '../src/types/marketplace';
import { PREVIEW_SECTIONS, previewBreeds, previewCategories, previewCommissionSummary, previewCommissions, previewFaqs, previewInquiries, previewListings, previewOverview, previewPrices, previewRegions, previewSellers, previewUser, previewAudit, previewReports, previewUsers } from './mock/syntheticData';

function readSection(): AdminSection {
  const p = new URLSearchParams(window.location.search);
  const s = p.get('section');
  if (s && PREVIEW_SECTIONS.includes(s as AdminSection)) return s as AdminSection;
  return 'overview';
}

function readLocale(): 'ar' | 'en' {
  const p = new URLSearchParams(window.location.search);
  return p.get('lang') === 'en' ? 'en' : 'ar';
}

export function PreviewApp() {
  const [section, setSection] = useState<AdminSection>(readSection);
  const locale = useMemo(readLocale, [typeof window !== 'undefined' ? window.location.search : '']);

  useEffect(() => {
    document.documentElement.lang = locale === 'en' ? 'en' : 'ar';
    document.documentElement.dir = locale === 'en' ? 'ltr' : 'rtl';
    try {
      localStorage.setItem('mirbah_locale', locale);
    } catch {}
  }, [locale]);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    p.set('section', section);
    const url = `${window.location.pathname}?${p.toString()}`;
    window.history.replaceState({}, '', url);
  }, [section]);

  return (
    <SiteCustomizationProvider>
      <div className="h-screen flex flex-col bg-[#f7f2ea]" data-preview-root>
        <MaraiAdminShell
          activeSection={section}
          onSectionChange={setSection}
          currentUser={previewUser}
          allListings={previewListings}
          categories={previewCategories}
          breeds={previewBreeds}
          regions={previewRegions}
          sellers={previewSellers}
          adminSellers={[]}
          auditLogs={previewAudit}
          overview={previewOverview}
          adminUsers={previewUsers}
          adminReports={previewReports}
          adminInquiries={previewInquiries}
          commissions={previewCommissions}
          commissionSummary={previewCommissionSummary}
          faqs={previewFaqs}
          indicativePrices={previewPrices}
          onRefreshData={async () => {}}
          onNavigateAccount={() => {}}
          onNavigateMarketplace={() => {}}
          onLogout={() => {}}
          onSelectListing={() => {}}
          onApproveListing={async () => {}}
          onRejectListing={async () => {}}
          onNotify={(m) => console.log('[preview notify]', m)}
          onCreateBreed={async () => {}}
        />
      </div>
    </SiteCustomizationProvider>
  );
}
