import { useMemo, useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import {
  Clock, HandHeart, Users, ArrowRightLeft, Plus, Search,
  Heart, ShieldCheck, Gift, Handshake, Target, ArrowUp, ArrowDown,
  TrendingUp, Loader2, Inbox, AlertCircle, LogOut,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Dialog } from '@/components/ui/Dialog';
import { useAuth } from '@/features/auth/AuthProvider';
import { cn } from '@/lib/utils';
import './time-bank.css';
import {
  OFFER_CATEGORIES,
  toNum,
  type OfferCategory,
  type OfferKind,
  type OfferRow,
} from './timeBankApi';
import {
  useMyAccount,
  useMyTransactions,
  useOffers,
  useCircles,
  useCreateOffer,
  useMatchOffer,
  useCircleMembership,
  type OfferWithAuthor,
} from './useTimeBankData';

/* ── Category emoji map (decorative only) ── */
const CATEGORY_EMOJI: Record<OfferCategory, string> = {
  errands: '🛒',
  companionship: '🤝',
  skills: '📚',
  transport: '🚗',
  household: '🏠',
  digital_help: '💻',
  other: '✨',
};

/* ── Async state helpers ── */
function StateBlock({
  variant,
  message,
  icon,
  action,
}: {
  variant: 'empty' | 'error';
  message: string;
  icon?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div
      className={cn('tb-state', variant === 'error' && 'tb-state--error')}
      role={variant === 'error' ? 'alert' : undefined}
    >
      <span className="tb-state__icon" aria-hidden="true">
        {icon ?? (variant === 'error' ? <AlertCircle className="h-7 w-7" /> : <Inbox className="h-7 w-7" />)}
      </span>
      <p>{message}</p>
      {action}
    </div>
  );
}

function SkeletonRows({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-hidden="true">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="p-4 rounded-xl border" style={{ borderColor: 'var(--theme-border)' }}>
          <div className="tb-skeleton tb-skeleton__line" style={{ width: '40%' }} />
          <div className="tb-skeleton tb-skeleton__line" style={{ width: '70%' }} />
          <div className="tb-skeleton tb-skeleton__line" style={{ width: '30%' }} />
        </div>
      ))}
    </div>
  );
}

/* ── Balance section (real account) ── */
function BalanceSection() {
  const { t } = useTranslation('time-bank');
  const { user } = useAuth();
  const { data: account, loading, error } = useMyAccount();

  if (!user) {
    return (
      <StateBlock
        variant="empty"
        icon={<Clock className="h-7 w-7" />}
        message={t('account.sign_in', 'Balansingizni koʻrish uchun tizimga kiring')}
      />
    );
  }
  if (loading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3" aria-hidden="true">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="p-4 rounded-xl border" style={{ borderColor: 'var(--theme-border)' }}>
            <div className="tb-skeleton" style={{ width: 20, height: 20, margin: '0 auto' }} />
            <div className="tb-skeleton tb-skeleton__line" style={{ width: '50%', margin: '8px auto' }} />
            <div className="tb-skeleton tb-skeleton__line" style={{ width: '70%', margin: '0 auto' }} />
          </div>
        ))}
      </div>
    );
  }
  if (error) {
    return <StateBlock variant="error" message={t('account.error', 'Balansni yuklab boʻlmadi')} />;
  }

  const earned = toNum(account?.total_earned);
  const spent = toNum(account?.total_spent);
  const balance = toNum(account?.balance_hours);
  const lifetime = earned + spent;

  const cards = [
    { icon: <ArrowUp className="h-5 w-5 text-emerald-600 mx-auto" aria-hidden="true" />, value: earned, label: t('account.given', 'Berilgan soatlar'), bg: 'linear-gradient(135deg, #ecfdf5, #d1fae5)', color: '#047857' },
    { icon: <ArrowDown className="h-5 w-5 text-blue-600 mx-auto" aria-hidden="true" />, value: spent, label: t('account.received', 'Olingan soatlar'), bg: 'linear-gradient(135deg, #eff6ff, #dbeafe)', color: '#1d4ed8' },
    { icon: <Clock className="h-5 w-5 text-amber-600 mx-auto" aria-hidden="true" />, value: balance, label: t('account.balance', 'Joriy balans'), bg: 'linear-gradient(135deg, #fefce8, #fef9c3)', color: '#b45309' },
    { icon: <TrendingUp className="h-5 w-5 text-purple-600 mx-auto" aria-hidden="true" />, value: lifetime, label: t('account.lifetime', 'Jami soatlar'), bg: 'linear-gradient(135deg, #f5f3ff, #ede9fe)', color: '#7e22ce' },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {cards.map((c, i) => (
        <div key={i} className="p-4 rounded-xl border text-center" style={{ borderColor: 'var(--theme-border)', background: c.bg }}>
          {c.icon}
          <div className="font-bold text-xl mt-1" style={{ color: c.color }}>{c.value}</div>
          <div className="text-xs" style={{ color: c.color }}>{c.label}</div>
        </div>
      ))}
    </div>
  );
}

/* ── Principles (static, but fully translated) ── */
function PrinciplesSection() {
  const { t } = useTranslation('time-bank');
  const items = [
    { icon: '⚖️', title: t('principles.equal_title', 'Vaqt = Vaqt'), desc: t('principles.equal_desc', '1 soat = 1 soat. Hamma teng.') },
    { icon: '🤝', title: t('principles.mutual_title', "O'zarolik"), desc: t('principles.mutual_desc', "Xayriya emas — o'zaro yordam.") },
    { icon: '💎', title: t('principles.value_title', 'Har bir hissa qadrli'), desc: t('principles.value_desc', 'Barcha hissa bir xil muhim.') },
  ];
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-50"><Heart className="h-5 w-5 text-emerald-600" aria-hidden="true" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('principles.title', 'Asosiy tamoyillar')}</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('principles.subtitle', 'Vaqt banki falsafasi — tenglik va qadr-qimmat')}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid sm:grid-cols-3 gap-3">
          {items.map((p, i) => (
            <div key={i} className="p-4 rounded-xl text-center" style={{ background: 'var(--theme-surface-2)' }}>
              <span className="text-2xl" aria-hidden="true">{p.icon}</span>
              <div className="font-medium text-sm mt-2" style={{ color: 'var(--theme-text)' }}>{p.title}</div>
              <p className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>{p.desc}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Offer/request creation dialog ── */
const offerFormSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().max(1000).optional(),
  category: z.enum(OFFER_CATEGORIES),
  // hours_estimate is registered with { valueAsNumber: true } so the RHF value
  // is already a number; z.number keeps input/output types aligned for the resolver.
  hours_estimate: z.number().positive().max(40),
  region: z.string().trim().max(120).optional(),
});
type OfferFormValues = z.infer<typeof offerFormSchema>;

function OfferDialog({
  kind,
  isOpen,
  onClose,
  onCreated,
}: {
  kind: OfferKind;
  isOpen: boolean;
  onClose: () => void;
  onCreated: () => void;
}) {
  const { t } = useTranslation('time-bank');
  const { submit, submitting } = useCreateOffer(() => {
    onCreated();
    onClose();
  });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<OfferFormValues>({
    resolver: zodResolver(offerFormSchema),
    defaultValues: { category: 'other', hours_estimate: 1 },
  });

  const onSubmit = async (values: OfferFormValues) => {
    const ok = await submit({ ...values, kind });
    if (ok) reset();
  };

  const title = kind === 'offer'
    ? t('dialog.offer_title', 'Vaqt taklif qilish')
    : t('dialog.request_title', 'Yordam soʻrash');

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title={title} size="lg">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label htmlFor="tb-title" className="block text-sm font-medium mb-1" style={{ color: 'var(--theme-text)' }}>
            {t('dialog.field_title', 'Sarlavha')}
          </label>
          <input
            id="tb-title"
            {...register('title')}
            className="w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            style={{ borderColor: 'var(--theme-border)' }}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'tb-title-err' : undefined}
          />
          {errors.title && <p id="tb-title-err" className="text-xs text-red-600 mt-1" role="alert">{t('errors.title_required', 'Sarlavha 3–120 belgidan iborat boʻlsin')}</p>}
        </div>
        <div>
          <label htmlFor="tb-desc" className="block text-sm font-medium mb-1" style={{ color: 'var(--theme-text)' }}>
            {t('dialog.field_description', 'Tavsif')}
          </label>
          <textarea
            id="tb-desc"
            {...register('description')}
            rows={3}
            className="w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            style={{ borderColor: 'var(--theme-border)' }}
          />
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="tb-cat" className="block text-sm font-medium mb-1" style={{ color: 'var(--theme-text)' }}>
              {t('dialog.field_category', 'Toifa')}
            </label>
            <select
              id="tb-cat"
              {...register('category')}
              className="w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              style={{ borderColor: 'var(--theme-border)' }}
            >
              {OFFER_CATEGORIES.map((c) => (
                <option key={c} value={c}>{t(`categories.${c}`, c)}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="tb-hours" className="block text-sm font-medium mb-1" style={{ color: 'var(--theme-text)' }}>
              {t('dialog.field_hours', 'Taxminiy soat')}
            </label>
            <input
              id="tb-hours"
              type="number"
              min={0.5}
              max={40}
              step={0.5}
              {...register('hours_estimate', { valueAsNumber: true })}
              className="w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              style={{ borderColor: 'var(--theme-border)' }}
              aria-invalid={Boolean(errors.hours_estimate)}
            />
            {errors.hours_estimate && <p className="text-xs text-red-600 mt-1" role="alert">{t('errors.hours_invalid', "Soat noto'g'ri")}</p>}
          </div>
        </div>
        <div>
          <label htmlFor="tb-region" className="block text-sm font-medium mb-1" style={{ color: 'var(--theme-text)' }}>
            {t('dialog.field_region', 'Hudud')}
          </label>
          <input
            id="tb-region"
            {...register('region')}
            className="w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            style={{ borderColor: 'var(--theme-border)' }}
          />
        </div>
        <div className="flex gap-2 justify-end pt-2">
          <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
            {t('actions.cancel', 'Bekor qilish')}
          </Button>
          <Button type="submit" disabled={submitting} className="bg-emerald-600 hover:bg-emerald-700 text-white">
            {submitting && <Loader2 className="h-4 w-4 tb-spin" aria-hidden="true" />}
            {t('actions.publish', 'Joylash')}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

/* ── Match confirmation dialog ── */
function MatchConfirmDialog({
  offer,
  onClose,
  onConfirmed,
}: {
  offer: OfferRow | null;
  onClose: () => void;
  onConfirmed: () => void;
}) {
  const { t } = useTranslation('time-bank');
  const { match, busyId } = useMatchOffer(() => {
    onConfirmed();
    onClose();
  });
  if (!offer) return null;
  const busy = busyId === offer.id;
  const isRequest = offer.kind === 'request';
  return (
    <Dialog
      isOpen={Boolean(offer)}
      onClose={onClose}
      title={isRequest ? t('match.help_title', 'Yordam berishni tasdiqlang') : t('match.request_title', "So'rovni tasdiqlang")}
      description={t('match.commitment', 'Bu boshqa inson bilan vaqt majburiyatini yaratadi.')}
      size="md"
    >
      <div className="space-y-4">
        <div className="p-3 rounded-lg" style={{ background: 'var(--theme-surface-2)' }}>
          <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{offer.title}</div>
          <div className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>
            ⏱ {toNum(offer.hours_estimate)} {t('units.hours', 'soat')}
          </div>
        </div>
        <p className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
          {t('match.honest_note', "Eslatma: e'lon egasi tasdiqlamaguncha moslik kutilmoqda holatida boʻladi. Sizning balansingiz faqat xizmat yakunlangach yangilanadi.")}
        </p>
        <div className="flex gap-2 justify-end">
          <Button variant="outline" onClick={onClose} disabled={busy}>{t('actions.cancel', 'Bekor qilish')}</Button>
          <Button onClick={() => void match(offer)} disabled={busy} className="bg-emerald-600 hover:bg-emerald-700 text-white">
            {busy && <Loader2 className="h-4 w-4 tb-spin" aria-hidden="true" />}
            {t('actions.confirm', 'Tasdiqlash')}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

/* ── Offer card ── */
function OfferCard({ offer, onRequest }: { offer: OfferWithAuthor; onRequest: (o: OfferRow) => void }) {
  const { t } = useTranslation('time-bank');
  const { user } = useAuth();
  const authorName = offer.author?.full_name?.trim() || t('common.member', 'Jamiyat aʼzosi');
  const isOwn = user?.id === offer.user_id;
  const matched = offer.status !== 'open';
  return (
    <div className="p-4 rounded-xl border transition-all hover:shadow-md" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
      <div className="flex items-start gap-3">
        <span className="text-2xl" aria-hidden="true">{CATEGORY_EMOJI[offer.category]}</span>
        <div className="flex-1 min-w-0">
          <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{offer.title}</div>
          <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
            {authorName}{offer.region ? ` • ${offer.region}` : ''}
          </div>
          {offer.description && <p className="text-xs mt-1" style={{ color: 'var(--theme-text-secondary)' }}>{offer.description}</p>}
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <Badge variant="info" size="sm">{t(`categories.${offer.category}`, offer.category)}</Badge>
            <span className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
              ⏱ {toNum(offer.hours_estimate)} {t('units.hours', 'soat')}
            </span>
            {matched && <Badge variant="warning" size="sm">{t(`status.${offer.status}`, offer.status)}</Badge>}
          </div>
        </div>
        {!isOwn && !matched && (
          <Button variant="outline" className="shrink-0 text-xs" onClick={() => onRequest(offer)}>
            <Handshake className="h-3.5 w-3.5" aria-hidden="true" /> {t('actions.request', "So'rov")}
          </Button>
        )}
        {isOwn && <Badge variant="success" size="sm" className="shrink-0">{t('common.yours', 'Sizniki')}</Badge>}
      </div>
    </div>
  );
}

/* ── Board section (offers or requests) ── */
function BoardSection({
  kind,
  onMatch,
  registerRefetch,
}: {
  kind: OfferKind;
  onMatch: (o: OfferRow) => void;
  registerRefetch: (fn: () => Promise<void>) => void;
}) {
  const { t } = useTranslation('time-bank');
  const [categoryFilter, setCategoryFilter] = useState<OfferCategory | 'all'>('all');
  const { data, loading, error, refetch } = useOffers(kind);
  registerRefetch(refetch);

  const filtered = useMemo(
    () => (categoryFilter === 'all' ? data : data.filter((o) => o.category === categoryFilter)),
    [data, categoryFilter],
  );

  const heading = kind === 'offer'
    ? { title: t('offers.title', 'Faol takliflar'), subtitle: t('offers.subtitle', "Jamiyat a'zolari taklif qilayotgan xizmatlar"), icon: <Gift className="h-5 w-5 text-blue-600" aria-hidden="true" />, bg: 'bg-blue-50' }
    : { title: t('requests.title', "Yordam so'rovlari"), subtitle: t('requests.subtitle', "Jamiyat a'zolari izlayotgan xizmatlar"), icon: <HandHeart className="h-5 w-5 text-amber-600" aria-hidden="true" />, bg: 'bg-amber-50' };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3 flex-wrap">
          <div className={cn('p-2 rounded-lg', heading.bg)}>{heading.icon}</div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{heading.title}</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{heading.subtitle}</p>
          </div>
          {!loading && !error && <Badge variant="info" size="sm" className="ml-auto">{filtered.length}</Badge>}
        </div>
        {/* Category filter */}
        <div className="flex flex-wrap gap-1.5 mt-3" role="group" aria-label={t('offers.filter_label', 'Toifa boʻyicha filtr')}>
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            aria-pressed={categoryFilter === 'all'}
            className={cn(
              'px-3 py-1 rounded-full text-xs border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500',
              categoryFilter === 'all' ? 'bg-emerald-50 border-emerald-300 text-emerald-700 font-semibold' : 'border-gray-200',
            )}
          >
            {t('categories.all', 'Barchasi')}
          </button>
          {OFFER_CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategoryFilter(c)}
              aria-pressed={categoryFilter === c}
              className={cn(
                'px-3 py-1 rounded-full text-xs border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500',
                categoryFilter === c ? 'bg-emerald-50 border-emerald-300 text-emerald-700 font-semibold' : 'border-gray-200',
              )}
            >
              <span aria-hidden="true">{CATEGORY_EMOJI[c]}</span> {t(`categories.${c}`, c)}
            </button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        {loading && <SkeletonRows rows={3} />}
        {!loading && error && <StateBlock variant="error" message={t('offers.error', 'Roʻyxatni yuklab boʻlmadi')} />}
        {!loading && !error && filtered.length === 0 && (
          <StateBlock
            variant="empty"
            message={
              categoryFilter !== 'all'
                ? t('offers.empty_filter', 'Bu toifada hozircha hech narsa yoʻq')
                : kind === 'offer'
                  ? t('offers.empty', 'Hozircha takliflar yoʻq. Birinchi boʻlib taklif qiling!')
                  : t('requests.empty', "Hozircha so'rovlar yoʻq.")
            }
          />
        )}
        {!loading && !error && filtered.length > 0 && (
          <div className="space-y-3">
            {filtered.map((o) => <OfferCard key={o.id} offer={o} onRequest={onMatch} />)}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ── Recent exchanges (real transactions) ── */
function ExchangesSection() {
  const { t } = useTranslation('time-bank');
  const { user } = useAuth();
  const { data, loading, error } = useMyTransactions(10);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-purple-50"><ArrowRightLeft className="h-5 w-5 text-purple-600" aria-hidden="true" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('exchanges.title', "So'nggi almashuvlar")}</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('exchanges.subtitle', 'Sizning vaqt tranzaksiyalaringiz')}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {!user && <StateBlock variant="empty" message={t('exchanges.sign_in', 'Tarixni koʻrish uchun tizimga kiring')} />}
        {user && loading && <SkeletonRows rows={3} />}
        {user && !loading && error && <StateBlock variant="error" message={t('exchanges.error', 'Tarixni yuklab boʻlmadi')} />}
        {user && !loading && !error && data.length === 0 && (
          <StateBlock variant="empty" message={t('exchanges.empty', 'Hali tranzaksiyalar yoʻq')} />
        )}
        {user && !loading && !error && data.length > 0 && (
          <div className="space-y-2">
            {data.map((e) => {
              const isOutgoing = e.from_user_id === user.id;
              const hours = toNum(e.hours);
              return (
                <div key={e.id} className="flex items-center gap-3 p-3 rounded-lg" style={{ background: 'var(--theme-surface-2)' }}>
                  <div className={cn('w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold', isOutgoing ? 'bg-emerald-500' : 'bg-blue-500')} aria-hidden="true">
                    {isOutgoing ? '↑' : '↓'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm" style={{ color: 'var(--theme-text)' }}>
                      {e.service_description || t('exchanges.untitled', 'Vaqt almashuvi')}
                    </div>
                    <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                      {(e.created_at ?? '').slice(0, 10)}
                      {e.status ? ` • ${t(`tx_status.${e.status}`, e.status)}` : ''}
                    </div>
                  </div>
                  <div className="font-bold text-sm" style={{ color: isOutgoing ? '#047857' : '#1d4ed8' }}>
                    {isOutgoing ? '−' : '+'}{hours} {t('units.h', 'soat')}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ── Circles (real, with join/leave) ── */
function CirclesSection() {
  const { t } = useTranslation('time-bank');
  const { data, loading, error, memberIds, refetch } = useCircles();
  const { toggle, busyId } = useCircleMembership(refetch);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-rose-50"><Users className="h-5 w-5 text-rose-600" aria-hidden="true" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('circles.title', 'Vaqt doiralari')}</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('circles.subtitle', 'Muntazam almashinuv guruhlari — chuqur aloqalar')}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading && <SkeletonRows rows={2} />}
        {!loading && error && <StateBlock variant="error" message={t('circles.error', 'Doiralarni yuklab boʻlmadi')} />}
        {!loading && !error && data.length === 0 && (
          <StateBlock variant="empty" message={t('circles.empty', 'Hozircha faol doiralar yoʻq')} />
        )}
        {!loading && !error && data.length > 0 && (
          <div className="grid sm:grid-cols-3 gap-3">
            {data.map((tc) => {
              const isMember = memberIds.has(tc.id);
              const busy = busyId === tc.id;
              return (
                <div key={tc.id} className="p-4 rounded-xl border text-center flex flex-col" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
                  <span className="text-2xl" aria-hidden="true">🤝</span>
                  <div className="font-medium text-sm mt-2" style={{ color: 'var(--theme-text)' }}>{tc.name}</div>
                  {tc.description && <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{tc.description}</div>}
                  <div className="text-xs mt-1" style={{ color: 'var(--theme-text-secondary)' }}>
                    {tc.region ? `${tc.region} • ` : ''}👥 {tc.member_count} {t('circles.members', 'aʼzo')}
                  </div>
                  <Button
                    variant="outline"
                    className={cn('w-full mt-2 text-xs', !isMember && 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600')}
                    onClick={() => void toggle(tc.id, isMember)}
                    disabled={busy}
                  >
                    {busy && <Loader2 className="h-3.5 w-3.5 tb-spin" aria-hidden="true" />}
                    {isMember
                      ? <><LogOut className="h-3.5 w-3.5" aria-hidden="true" /> {t('actions.leave', 'Chiqish')}</>
                      : <><Plus className="h-3.5 w-3.5" aria-hidden="true" /> {t('actions.join', "Qo'shilish")}</>}
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ── Categories overview (real counts derived from offers) ── */
function CategoriesOverview({ counts }: { counts: Record<string, number> }) {
  const { t } = useTranslation('time-bank');
  return (
    <div>
      <h2 className="text-lg font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--theme-text)' }}>
        <Target className="h-5 w-5 text-emerald-600" aria-hidden="true" /> {t('categories.title', 'Xizmat toifalari')}
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2">
        {OFFER_CATEGORIES.map((c) => (
          <div key={c} className="p-3 rounded-xl border text-center" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
            <span className="text-xl" aria-hidden="true">{CATEGORY_EMOJI[c]}</span>
            <div className="font-medium text-xs mt-1" style={{ color: 'var(--theme-text)' }}>{t(`categories.${c}`, c)}</div>
            <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{counts[c] ?? 0} {t('categories.count_label', 'taklif')}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Main page ── */
export function TimeBankPage() {
  const { t } = useTranslation('time-bank');
  const [offerDialog, setOfferDialog] = useState<OfferKind | null>(null);
  const [matchTarget, setMatchTarget] = useState<OfferRow | null>(null);

  // Refetch hooks registered by the two board sections (so a create/match in the
  // hero or a card refreshes the relevant board).
  const [offerRefetch, setOfferRefetch] = useState<(() => Promise<void>) | null>(null);
  const [requestRefetch, setRequestRefetch] = useState<(() => Promise<void>) | null>(null);

  // Real category counts for the overview, derived from the live offers board.
  const { data: offerData } = useOffers('offer');
  const counts = useMemo(() => {
    const acc: Record<string, number> = {};
    for (const o of offerData) acc[o.category] = (acc[o.category] ?? 0) + 1;
    return acc;
  }, [offerData]);

  const refreshAll = async () => {
    await offerRefetch?.();
    await requestRefetch?.();
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Hero */}
      <header className="rounded-2xl overflow-hidden p-6 md:p-8" style={{ background: 'linear-gradient(135deg, #065f46 0%, #047857 40%, #059669 100%)' }}>
        <div className="flex items-center gap-2 mb-2">
          <HandHeart className="h-6 w-6 text-emerald-300" aria-hidden="true" />
          <Badge variant="success" size="sm" className="bg-emerald-400/20 text-emerald-200 border-emerald-400/30">{t('hero.badge', 'Vaqt Banki')}</Badge>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">{t('hero.title', 'IMKON Vaqt Banki')}</h1>
        <p className="text-emerald-200 max-w-2xl text-sm">
          {t('hero.subtitle', "Muqobil iqtisodiyot — VAQT valyuta. 1 soat berilgan = 1 soat olingan. Har bir inson teng.")}
        </p>
        <div className="flex gap-3 mt-4 flex-wrap">
          <Button className="bg-emerald-500 hover:bg-emerald-600 text-white" onClick={() => setOfferDialog('offer')}>
            <Plus className="h-4 w-4" aria-hidden="true" /> {t('hero.offer_cta', 'Vaqt taklif qilish')}
          </Button>
          <Button variant="outline" className="border-emerald-400/50 text-emerald-200 hover:bg-emerald-400/10" onClick={() => setOfferDialog('request')}>
            <Search className="h-4 w-4" aria-hidden="true" /> {t('hero.request_cta', "Yordam so'rash")}
          </Button>
        </div>
      </header>

      <BalanceSection />
      <PrinciplesSection />
      <CategoriesOverview counts={counts} />

      <BoardSection kind="offer" onMatch={setMatchTarget} registerRefetch={(fn) => setOfferRefetch(() => fn)} />
      <BoardSection kind="request" onMatch={setMatchTarget} registerRefetch={(fn) => setRequestRefetch(() => fn)} />

      <ExchangesSection />
      <CirclesSection />

      {/* Safety note */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
              <p className="font-medium mb-1" style={{ color: 'var(--theme-text)' }}>{t('safety.title', 'Xavfsizlik va ishonch')}</p>
              <p>{t('safety.body', "Almashuvlar ikkala tomon roziligi bilan amalga oshiriladi. Xizmat yakunlangach balans yangilanadi. Shubhali xatti-harakatlar haqida xabar bering.")}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Dialogs */}
      {offerDialog && (
        <OfferDialog
          kind={offerDialog}
          isOpen={Boolean(offerDialog)}
          onClose={() => setOfferDialog(null)}
          onCreated={() => void refreshAll()}
        />
      )}
      <MatchConfirmDialog
        offer={matchTarget}
        onClose={() => setMatchTarget(null)}
        onConfirmed={() => void refreshAll()}
      />

      {/* Done indicator for screen readers when refetch completes is implicit via lists */}
      <span className="tb-visually-hidden" aria-live="polite" />
    </div>
  );
}
