import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ConsentAndAnalytics } from '@/components/layout/ConsentAndAnalytics';
import { MotionProvider } from '@/animations/providers/MotionProvider';
import { PreviewBridgeLoader } from '@/components/cms/PreviewBridgeLoader';

/** Public website chrome. Kept out of the root layout so /admin ships none of it. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main id="main" tabIndex={-1} style={{ outline: 'none' }}>
        {children}
      </main>
      <Footer />
      <ConsentAndAnalytics />
      <MotionProvider />
      <PreviewBridgeLoader />
    </>
  );
}
