/**
 * InterestButton.tsx — Records a genuine expression of interest (patron,
 * apprenticeship, or become-artisan) as a persisted notification on the user's
 * own account. No fabricated approval: the toast honestly confirms the interest
 * was received and a team member will follow up. Auth-gated, loading + error.
 */
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import * as api from './artisanalApi';
import type { InterestType } from './artisanalApi';
import { cn } from '@/lib/utils';

interface InterestButtonProps {
  type: InterestType;
  title: string;
  detail: string;
  label: string;
  className?: string;
  icon?: ReactNode;
}

export function InterestButton({
  type,
  title,
  detail,
  label,
  className,
  icon,
}: InterestButtonProps) {
  const { t } = useTranslation('artisanal');
  const { user } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleClick = async () => {
    if (!user?.id) {
      toast.error(t('errors.sign_in_required'));
      return;
    }
    setSubmitting(true);
    try {
      const ok = await api.recordInterest(user.id, type, title, detail);
      if (ok) {
        setDone(true);
        toast.success(t('interest.recorded'));
      } else {
        toast.error(t('interest.failed'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={submitting || done}
      className={cn('inline-flex items-center justify-center gap-2 disabled:opacity-70', className)}
    >
      {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {!submitting && icon}
      {done ? t('interest.received') : label}
    </button>
  );
}
