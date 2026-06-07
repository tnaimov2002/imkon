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
  const go = useCallback((s: Screen) => () => setScreen(s), []);
  switch (screen) {
    case 'landing': return <MarketplaceLanding onGoBrowse={go('browse')} onGoProvider={go('become-provider')} onGoMyServices={go('my-services')} onGoOrders={go('orders')} onOpenService={() => setScreen('detail')} />;
    case 'browse': return <MarketplaceBrowse onBack={go('landing')} onOpenService={() => setScreen('detail')} />;
    case 'detail': return <ServiceDetail onBack={go('browse')} />;
    case 'become-provider': return <BecomeProvider onBack={go('landing')} />;
    case 'my-services': return <MyServices onBack={go('landing')} />;
    case 'orders': return <MarketplaceOrders onBack={go('landing')} />;
    default: return null;
  }
}
