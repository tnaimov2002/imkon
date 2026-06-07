/**
 * MarketplacePage — Router for IMKON Savdo Bozori (adaptive equipment marketplace).
 * Wraps all screens in MarketplaceProvider so cart/wishlist state is shared.
 */
import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { MarketplaceLanding } from './MarketplaceLanding';
import { ProductCatalog } from './ProductCatalog';
import { ProductDetail } from './ProductDetail';
import { SellerDirectory } from './SellerDirectory';
import { CustomRequests } from './CustomRequests';
import { CartCheckout } from './CartCheckout';
import { MarketplaceProvider } from './useMarketplace';
import { useVoiceCommands } from '@/features/voice-first/useVoiceCommands';
import type { VoiceCommand } from '@imkon/voice-first';
import './marketplace.css';

type Screen =
  | { name: 'landing' }
  | { name: 'catalog'; categoryId?: string }
  | { name: 'detail'; productId: string }
  | { name: 'sellers' }
  | { name: 'requests' }
  | { name: 'cart' };

function MarketplaceRouter() {
  const { t } = useTranslation('marketplace');
  const [screen, setScreen] = useState<Screen>({ name: 'landing' });

  // Voice command descriptions are localized; patterns stay multilingual so the
  // commands resolve regardless of the active UI language.
  const commands: VoiceCommand[] = [
    {
      id: 'mk-catalog',
      patterns: ['mahsulotlar', 'katalog', 'bozor', 'товары', 'каталог', 'products', 'catalog'],
      keywords: ['mahsulot', 'katalog', 'sotib', 'товар', 'product'],
      intentType: 'navigate',
      defaultTarget: 'catalog',
      activeRoutes: ['/dashboard/marketplace*'],
      description: t('voice.catalog'),
      emoji: '🛒',
      category: 'navigation',
      priority: 8,
    },
    {
      id: 'mk-sellers',
      patterns: ['sotuvchilar', 'dokonlar', 'продавцы', 'магазины', 'sellers', 'shops'],
      keywords: ['sotuvchi', 'dokon', 'kompaniya', 'продавец', 'seller'],
      intentType: 'navigate',
      defaultTarget: 'sellers',
      activeRoutes: ['/dashboard/marketplace*'],
      description: t('voice.sellers'),
      emoji: '🏪',
      category: 'navigation',
      priority: 8,
    },
    {
      id: 'mk-cart',
      patterns: ['savat', 'savatcha', 'корзина', 'cart', 'basket'],
      keywords: ['savat', 'корзина', 'cart'],
      intentType: 'navigate',
      defaultTarget: 'cart',
      activeRoutes: ['/dashboard/marketplace*'],
      description: t('voice.cart'),
      emoji: '🧺',
      category: 'navigation',
      priority: 7,
    },
  ];
  useVoiceCommands(commands, '/dashboard/marketplace');

  const goLanding = useCallback(() => setScreen({ name: 'landing' }), []);
  const goCatalog = useCallback(
    (categoryId?: string) => setScreen({ name: 'catalog', ...(categoryId ? { categoryId } : {}) }),
    [],
  );
  const goDetail = useCallback((productId: string) => setScreen({ name: 'detail', productId }), []);
  const goSellers = useCallback(() => setScreen({ name: 'sellers' }), []);
  const goRequests = useCallback(() => setScreen({ name: 'requests' }), []);
  const goCart = useCallback(() => setScreen({ name: 'cart' }), []);

  switch (screen.name) {
    case 'landing':
      return (
        <MarketplaceLanding
          onGoCatalog={() => goCatalog()}
          onGoSellers={goSellers}
          onGoRequests={goRequests}
          onGoCart={goCart}
          onOpenCategory={(id) => goCatalog(id)}
          onOpenProduct={goDetail}
        />
      );
    case 'catalog':
      return (
        <ProductCatalog
          initialCategoryId={screen.categoryId}
          onBack={goLanding}
          onGoCart={goCart}
          onOpenProduct={goDetail}
        />
      );
    case 'detail':
      return <ProductDetail productId={screen.productId} onBack={() => goCatalog()} onGoCart={goCart} />;
    case 'sellers':
      return <SellerDirectory onBack={goLanding} />;
    case 'requests':
      return <CustomRequests onBack={goLanding} />;
    case 'cart':
      return <CartCheckout onBack={goLanding} onGoCatalog={() => goCatalog()} />;
    default:
      return null;
  }
}

export function MarketplacePage() {
  return (
    <MarketplaceProvider>
      <MarketplaceRouter />
    </MarketplaceProvider>
  );
}
