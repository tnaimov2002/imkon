/**
 * BuyDialog.tsx — Honest single-item purchase flow.
 *
 * Creates a real marketplace.orders row (status 'pending', payment_method
 * 'pending'). Payment is NEVER faked — the dialog clearly states that payment is
 * arranged separately after the order is recorded. Gated on auth; loading + error
 * handled with toasts; success surfaces the real order id.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Loader2, ShoppingCart, CheckCircle2 } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { useAuth } from '@/features/auth/AuthProvider';
import * as api from './artisanalApi';
import type { ArtisanItem } from './artisanalApi';
import { formatPrice, localeFor } from './artisanalFormat';

interface BuyDialogProps {
  item: ArtisanItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export function BuyDialog({ item, isOpen, onClose }: BuyDialogProps) {
  const { t, i18n } = useTranslation('artisanal');
  const { user } = useAuth();
  const locale = localeFor(i18n.language);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);

  const reset = () => {
    setQuantity(1);
    setNotes('');
    setSubmitting(false);
    setOrderId(null);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = async () => {
    if (!item) return;
    if (!user?.id) {
      toast.error(t('errors.sign_in_required'));
      return;
    }
    setSubmitting(true);
    try {
      const order = await api.createOrder({
        userId: user.id,
        item,
        quantity,
        notes: notes.trim() || undefined,
      });
      setOrderId(order.id);
      toast.success(t('buy.order_recorded'));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('errors.order'));
    } finally {
      setSubmitting(false);
    }
  };

  if (!item) return null;

  const total = item.priceUzs * quantity;

  return (
    <Dialog isOpen={isOpen} onClose={handleClose} title={t('buy.title')} size="md">
      {orderId ? (
        <div className="text-center" role="status" aria-live="polite">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" aria-hidden="true" />
          <p className="mt-2 font-semibold" style={{ color: 'var(--theme-text)' }}>
            {t('buy.success_title')}
          </p>
          <p className="mt-1 text-sm" style={{ color: 'var(--theme-text-muted)' }}>
            {t('buy.success_body')}
          </p>
          <p className="mt-2 text-xs" style={{ color: 'var(--theme-text-muted)' }}>
            {t('buy.order_ref', { id: orderId.slice(0, 8) })}
          </p>
          <button
            type="button"
            onClick={handleClose}
            className="mt-4 inline-flex items-center justify-center rounded-lg bg-amber-600 px-6 py-2 text-sm font-medium text-white hover:bg-amber-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
          >
            {t('common.done')}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <p className="font-medium" style={{ color: 'var(--theme-text)' }}>
              {item.title}
            </p>
            <p className="text-sm" style={{ color: 'var(--theme-text-muted)' }}>
              {formatPrice(item.priceUzs, locale)} {t('common.som')}
            </p>
          </div>

          <div>
            <label
              htmlFor="buy-qty"
              className="mb-1 block text-sm font-medium"
              style={{ color: 'var(--theme-text)' }}
            >
              {t('buy.quantity')}
            </label>
            <input
              id="buy-qty"
              name="quantity"
              type="number"
              min={1}
              max={99}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Math.min(99, Number(e.target.value) || 1)))}
              className="w-24 rounded-lg border px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-600"
              style={{ borderColor: 'var(--theme-border)' }}
            />
          </div>

          <div>
            <label
              htmlFor="buy-notes"
              className="mb-1 block text-sm font-medium"
              style={{ color: 'var(--theme-text)' }}
            >
              {t('buy.notes')}
            </label>
            <textarea
              id="buy-notes"
              name="notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t('buy.notes_placeholder')}
              className="w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-600"
              style={{ borderColor: 'var(--theme-border)' }}
            />
          </div>

          <div className="flex items-center justify-between text-sm">
            <span style={{ color: 'var(--theme-text-muted)' }}>{t('buy.total')}</span>
            <span className="font-bold" style={{ color: 'var(--theme-text)' }}>
              {formatPrice(total, locale)} {t('common.som')}
            </span>
          </div>

          {/* Honest payment status — payment is NOT processed here. */}
          <p
            className="rounded-lg p-3 text-xs"
            style={{ background: 'var(--art-50, #fffbeb)', color: 'var(--art-chip-text, #5a2d05)' }}
          >
            {t('buy.payment_pending_note')}
          </p>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-amber-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
            )}
            {submitting ? t('buy.submitting') : t('buy.confirm')}
          </button>
        </div>
      )}
    </Dialog>
  );
}
