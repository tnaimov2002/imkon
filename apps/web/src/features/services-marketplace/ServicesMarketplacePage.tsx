import { useState, useCallback } from 'react';
import { MarketplaceLanding } from './MarketplaceLanding';
import { MarketplaceBrowse } from './MarketplaceBrowse';
import { ServiceDetail } from './ServiceDetail';
import { BecomeProvider } from './BecomeProvider';
import { MyServices } from './MyServices';
import { MarketplaceOrders } from './MarketplaceOrders';
import './marketplace.css';

type Screen = 'landing' | 'browse' | 'detail' | 'become-provider' | 'my-services' | 'orders';

export function ServicesMarketplacePage() {
  const [screen, setScreen] = useState<Screen>('landing');
  /** The listing id passed through cards into the detail screen. */
  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);
  /** Category id propagated from a landing category card into browse. */
  const [browseCategoryId, setBrowseCategoryId] = useState<string | null>(null);

  const go = useCallback((s: Screen) => () => setScreen(s), []);

  const openService = useCallback((listingId: string) => {
    setSelectedListingId(listingId);
    setScreen('detail');
  }, []);

  const openBrowse = useCallback((categoryId?: string | null) => {
    setBrowseCategoryId(categoryId ?? null);
    setScreen('browse');
  }, []);

  switch (screen) {
    case 'landing':
      return (
        <MarketplaceLanding
          onGoBrowse={openBrowse}
          onGoProvider={go('become-provider')}
          onGoMyServices={go('my-services')}
          onGoOrders={go('orders')}
          onOpenService={openService}
        />
      );
    case 'browse':
      return (
        <MarketplaceBrowse
          initialCategoryId={browseCategoryId}
          onBack={go('landing')}
          onOpenService={openService}
        />
      );
    case 'detail':
      return (
        <ServiceDetail
          listingId={selectedListingId}
          onBack={go('browse')}
          onGoOrders={go('orders')}
        />
      );
    case 'become-provider':
      return <BecomeProvider onBack={go('landing')} onDone={go('my-services')} />;
    case 'my-services':
      return <MyServices onBack={go('landing')} onBecomeProvider={go('become-provider')} />;
    case 'orders':
      return <MarketplaceOrders onBack={go('landing')} onGoBrowse={openBrowse} />;
    default:
      return null;
  }
}
