import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import '../pages.css';
import { BackToTop } from './BackToTop';
import { ContactCTA } from './ContactCTA';
import { RelatedLinks, type RelatedLinkItem } from './RelatedLinks';

/* Re-use existing landing header/footer from LandingPage */
/* We import the landing.css for header/footer styles */
import '../../landing/landing.css';

interface PageLayoutProps {
  children: React.ReactNode;
  relatedLinks?: RelatedLinkItem[];
  showContactCTA?: boolean;
  /** SEO: sets document title */
  title?: string;
  /** SEO: sets meta description */
  description?: string;
}

/**
 * Shared layout for all public (non-dashboard) pages.
 * Includes the landing header, footer, back-to-top, contact CTA, and related links.
 */
export function PageLayout({
  children,
  relatedLinks = [],
  showContactCTA = true,
  title,
  description,
}: PageLayoutProps) {
  const { pathname } = useLocation();

  /* Scroll to top on route change */
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  /* SEO meta */
  useEffect(() => {
    if (title) {
      document.title = `${title} | IMKON`;
    }
    if (description) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) {
        meta.setAttribute('content', description);
      } else {
        const newMeta = document.createElement('meta');
        newMeta.name = 'description';
        newMeta.content = description;
        document.head.appendChild(newMeta);
      }
    }
  }, [title, description]);

  return (
    <>
      <main id="main-content" role="main">
        {children}
      </main>
      {relatedLinks.length > 0 && <RelatedLinks links={relatedLinks} />}
      {showContactCTA && <ContactCTA />}
      <BackToTop />
    </>
  );
}
