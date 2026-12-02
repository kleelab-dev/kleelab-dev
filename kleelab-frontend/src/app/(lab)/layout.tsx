import { EnquiryChat } from '@/components/site/EnquiryChat';
import { SiteFooter } from '@/components/site/SiteFooter';
import { LabHeader } from '@/components/lab/LabHeader';
import { SmoothScroll } from '@/components/lab/SmoothScroll';

/** Shell for the Cyanotype redesign preview: floating header, smooth scroll, same footer and chat. */
export default function LabLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <SmoothScroll>
      <div className="flex min-h-screen flex-col bg-paper">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <LabHeader />
        <main id="main" tabIndex={-1} className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <EnquiryChat />
      </div>
    </SmoothScroll>
  );
}
