/**
 * CartBadge — Cart shortcut button with a live item count (announced to AT).
 */
import { useTranslation } from 'react-i18next';
import { ShoppingCart } from 'lucide-react';
import { useMarketplace } from './useMarketplace';

interface Props {
  onClick: () => void;
}

export function CartBadge({ onClick }: Props) {
  const { t } = useTranslation('marketplace');
  const { cartCount } = useMarketplace();

  return (
    <button
      type="button"
      className="mk-cart-badge"
      onClick={onClick}
      aria-label={t('cart.open_with_count', { count: cartCount })}
    >
      <ShoppingCart size={18} aria-hidden="true" />
      {cartCount > 0 && (
        <span className="mk-cart-count" aria-hidden="true">
          {cartCount}
        </span>
      )}
      <span className="mk-cart-badge-label">{t('actions.cart')}</span>
      <span className="mk-sr-only" aria-live="polite">
        {t('cart.count_status', { count: cartCount })}
      </span>
    </button>
  );
}
