/**
 * MarketplacePage — Router for IMKON Savdo Bozori
 */
import { useState, useCallback } from 'react';
import { MarketplaceLanding } from './MarketplaceLanding';
import { ProductCatalog } from './ProductCatalog';
import { SellerDirectory } from './SellerDirectory';
import { CustomRequests } from './CustomRequests';
import { useVoiceCommands } from '@/features/voice-first/useVoiceCommands';
import type { VoiceCommand } from '@imkon/voice-first';
import './marketplace.css';

type Screen = 'landing' | 'catalog' | 'sellers' | 'requests';

const MK_COMMANDS: VoiceCommand[] = [
  { id: 'mk-catalog', patterns: ['mahsulotlar', 'katalog', 'bozor'], keywords: ['mahsulot', 'katalog', 'sotib'], intentType: 'navigate', defaultTarget: 'catalog', activeRoutes: ['/dashboard/marketplace*'], description: 'Mahsulotlar katalogi', emoji: '🛒', category: 'navigation', priority: 8 },
  { id: 'mk-sellers', patterns: ['sotuvchilar', 'dokonlar'], keywords: ['sotuvchi', 'dokon', 'kompaniya'], intentType: 'navigate', defaultTarget: 'sellers', activeRoutes: ['/dashboard/marketplace*'], description: 'Sotuvchilar', emoji: '🏪', category: 'navigation', priority: 8 },
];

export function MarketplacePage() {
  const [screen, setScreen] = useState<Screen>('landing');
  useVoiceCommands(MK_COMMANDS, '/dashboard/marketplace');
  const go = useCallback((s: Screen) => () => setScreen(s), []);

  switch (screen) {
    case 'landing': return <MarketplaceLanding onGoCatalog={go('catalog')} onGoSellers={go('sellers')} onGoRequests={go('requests')} />;
    case 'catalog': return <ProductCatalog onBack={go('landing')} />;
    case 'sellers': return <SellerDirectory onBack={go('landing')} />;
    case 'requests': return <CustomRequests onBack={go('landing')} />;
    default: return null;
  }
}
