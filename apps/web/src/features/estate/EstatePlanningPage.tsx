import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import {
  ScrollText, Heart, Shield, FileText, Key, CheckCircle2, Circle,
  Plus, Phone, Scale, HeartHandshake, Flower2, CloudSun, Loader2,
  AlertCircle, Inbox, Trash2, FileUp, ExternalLink, Save,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Dialog } from '@/components/ui/Dialog';
import { useAuth } from '@/features/auth/AuthProvider';
import { cn } from '@/lib/utils';
import './estate.css';
import {
  DOCUMENT_TYPES,
  DOCUMENT_STATUSES,
  type DocumentType,
  type DocumentStatus,
} from './estateApi';
import { useEstateProgress, useEstateDocuments } from './useEstateData';

/* ── Stable checklist keys (persisted in estate_progress.checklist) ── */
const WILL_STEP_KEYS = Array.from({ length: 11 }, (_, i) => `will.step.${i + 1}`);
const DIRECTIVE_KEYS = ['directive.living_will', 'directive.poa', 'directive.care_location', 'directive.organ_donation'] as const;
const DIGITAL_KEYS = ['digital.imkon', 'digital.social', 'digital.email', 'digital.cloud', 'digital.crypto'] as const;
const SECTION_KEYS = ['section.will', 'section.advance', 'section.trust', 'section.digital', 'section.guardian', 'section.funeral'] as const;
const LEGAL_CHOICE_KEY = 'legal_review.choice';

const CRISIS_LINE = '1199';

/* ── Async state helpers ── */
function StateBlock({ variant, message }: { variant: 'empty' | 'error'; message: string }) {
  return (
    <div className={cn('estate-state', variant === 'error' && 'estate-state--error')} role={variant === 'error' ? 'alert' : undefined}>
      <span className="estate-state__icon" aria-hidden="true">
        {variant === 'error' ? <AlertCircle className="h-7 w-7" /> : <Inbox className="h-7 w-7" />}
      </span>
      <p>{message}</p>
    </div>
  );
}

function SkeletonRows({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-2" aria-hidden="true">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="p-3 rounded-xl border" style={{ borderColor: 'var(--theme-border)' }}>
          <div className="estate-skeleton estate-skeleton__line" style={{ width: '50%' }} />
          <div className="estate-skeleton estate-skeleton__line" style={{ width: '75%' }} />
        </div>
      ))}
    </div>
  );
}

/* ── Accessible progress bar ── */
function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="flex items-center gap-2 mt-3">
      <div
        className="estate-progress flex-1"
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label}
      >
        <div className="estate-progress__fill" style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs font-medium" style={{ color: 'var(--theme-text-muted)' }}>{value}/{max}</span>
    </div>
  );
}

/* ── Sensitive intro ── */
function SensitiveIntro() {
  const { t } = useTranslation('estate');
  return (
    <div className="rounded-2xl p-5 border" style={{ borderColor: 'var(--theme-border)', background: 'linear-gradient(135deg, #faf5ff, #f5f3ff)' }}>
      <div className="flex items-start gap-3">
        <CloudSun className="h-6 w-6 text-purple-400 shrink-0" aria-hidden="true" />
        <div>
          <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('intro.body', 'Bu sahifa hayotning eng nozik mavzulariga bagʻishlangan. Hech qanday shoshilish yoʻq. Saqlang, istalgan vaqtda qaytib keling.')}</p>
          <p className="text-xs mt-2 italic" style={{ color: 'var(--theme-text-muted)' }}>{t('intro.quote', '"Tayyorgarlik koʻrish — sevganlaringizga eng katta muhabbat alomati." 💜')}</p>
        </div>
      </div>
    </div>
  );
}

/* ── A toggleable checklist row that persists to estate_progress ── */
function ChecklistRow({
  done,
  saving,
  disabled,
  icon,
  title,
  desc,
  onToggle,
}: {
  done: boolean;
  saving: boolean;
  disabled: boolean;
  icon: string;
  title: string;
  desc?: string;
  onToggle: () => void;
}) {
  const { t } = useTranslation('estate');
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={disabled || saving}
      aria-pressed={done}
      className={cn(
        'w-full flex items-center gap-3 p-3 rounded-xl text-left border transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 disabled:opacity-60',
        done ? 'border-purple-200' : '',
      )}
      style={{ background: done ? 'var(--theme-surface-2)' : 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}
    >
      <span className="shrink-0" aria-hidden="true">
        {saving ? <Loader2 className="h-5 w-5 text-purple-500 estate-spin" /> : done ? <CheckCircle2 className="h-5 w-5 text-purple-600" /> : <Circle className="h-5 w-5 text-gray-300" />}
      </span>
      <span className="text-lg" aria-hidden="true">{icon}</span>
      <span className="flex-1 min-w-0">
        <span className="block font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{title}</span>
        {desc && <span className="block text-xs" style={{ color: 'var(--theme-text-muted)' }}>{desc}</span>}
      </span>
      <span className="estate-visually-hidden">{done ? t('a11y.completed', 'bajarildi') : t('a11y.not_completed', 'bajarilmagan')}</span>
    </button>
  );
}

/* ── Document create dialog ── */
const docFormSchema = z.object({
  title: z.string().trim().min(2).max(160),
  document_type: z.enum(DOCUMENT_TYPES),
  status: z.enum(DOCUMENT_STATUSES),
  content: z.string().trim().max(20000).optional(),
});
type DocFormValues = z.infer<typeof docFormSchema>;

function DocumentDialog({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { t } = useTranslation('estate');
  const { create, busy } = useEstateDocuments();
  const [file, setFile] = useState<File | null>(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<DocFormValues>({
    resolver: zodResolver(docFormSchema),
    defaultValues: { document_type: 'will', status: 'draft' },
  });

  const onSubmit = async (values: DocFormValues) => {
    const ok = await create(values, file);
    if (ok) {
      reset();
      setFile(null);
      onClose();
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title={t('documents.add_title', 'Hujjat qoʻshish')} size="lg">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label htmlFor="es-doc-title" className="block text-sm font-medium mb-1" style={{ color: 'var(--theme-text)' }}>{t('documents.field_title', 'Sarlavha')}</label>
          <input id="es-doc-title" {...register('title')} className="w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500" style={{ borderColor: 'var(--theme-border)' }} aria-invalid={Boolean(errors.title)} />
          {errors.title && <p className="text-xs text-red-600 mt-1" role="alert">{t('errors.doc_title_short', 'Sarlavha juda qisqa')}</p>}
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="es-doc-type" className="block text-sm font-medium mb-1" style={{ color: 'var(--theme-text)' }}>{t('documents.field_type', 'Turi')}</label>
            <select id="es-doc-type" {...register('document_type')} className="w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500" style={{ borderColor: 'var(--theme-border)' }}>
              {DOCUMENT_TYPES.map((dt) => <option key={dt} value={dt}>{t(`doc_types.${dt}`, dt)}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="es-doc-status" className="block text-sm font-medium mb-1" style={{ color: 'var(--theme-text)' }}>{t('documents.field_status', 'Holati')}</label>
            <select id="es-doc-status" {...register('status')} className="w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500" style={{ borderColor: 'var(--theme-border)' }}>
              {DOCUMENT_STATUSES.map((s) => <option key={s} value={s}>{t(`doc_statuses.${s}`, s)}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="es-doc-content" className="block text-sm font-medium mb-1" style={{ color: 'var(--theme-text)' }}>{t('documents.field_notes', 'Eslatma')}</label>
          <textarea id="es-doc-content" {...register('content')} rows={3} className="w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500" style={{ borderColor: 'var(--theme-border)' }} />
        </div>
        <div>
          <label htmlFor="es-doc-file" className="block text-sm font-medium mb-1" style={{ color: 'var(--theme-text)' }}>{t('documents.field_file', 'Fayl (ixtiyoriy)')}</label>
          <input
            id="es-doc-file"
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="w-full text-sm"
          />
          <p className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>{t('documents.file_hint', 'PDF yoki rasm, maks. 15 MB. Fayllar shaxsiy va himoyalangan saqlanadi.')}</p>
        </div>
        <div className="flex gap-2 justify-end pt-2">
          <Button type="button" variant="outline" onClick={onClose} disabled={busy}>{t('actions.cancel', 'Bekor qilish')}</Button>
          <Button type="submit" disabled={busy} className="bg-purple-600 hover:bg-purple-700 text-white">
            {busy && <Loader2 className="h-4 w-4 estate-spin" aria-hidden="true" />}
            <FileUp className="h-4 w-4" aria-hidden="true" /> {t('actions.save', 'Saqlash')}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

/* ── Documents section (real CRUD) ── */
function DocumentsSection() {
  const { t } = useTranslation('estate');
  const { user } = useAuth();
  const { documents, loading, error, busy, openFile, remove } = useEstateDocuments();
  const [addOpen, setAddOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="p-2 rounded-lg bg-purple-50"><FileText className="h-5 w-5 text-purple-600" aria-hidden="true" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('documents.title', 'Hujjatlarim')}</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('documents.subtitle', 'Vasiyatnoma, koʻrsatmalar va boshqa hujjatlar')}</p>
          </div>
          {user && (
            <Button className="ml-auto bg-purple-600 hover:bg-purple-700 text-white" onClick={() => setAddOpen(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" /> {t('documents.add', 'Qoʻshish')}
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {!user && <StateBlock variant="empty" message={t('documents.sign_in', 'Hujjatlaringizni koʻrish uchun tizimga kiring')} />}
        {user && loading && <SkeletonRows rows={2} />}
        {user && !loading && error && <StateBlock variant="error" message={t('documents.error', 'Hujjatlarni yuklab boʻlmadi')} />}
        {user && !loading && !error && documents.length === 0 && (
          <StateBlock variant="empty" message={t('documents.empty', 'Hali hujjatlar yoʻq. Birinchisini qoʻshing.')} />
        )}
        {user && !loading && !error && documents.length > 0 && (
          <ul className="space-y-2">
            {documents.map((d) => (
              <li key={d.id} className="flex items-center gap-3 p-3 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
                <FileText className="h-5 w-5 text-purple-500 shrink-0" aria-hidden="true" />
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm truncate" style={{ color: 'var(--theme-text)' }}>{d.title}</div>
                  <div className="text-xs flex items-center gap-2" style={{ color: 'var(--theme-text-muted)' }}>
                    <span>{t(`doc_types.${d.document_type as DocumentType}`, d.document_type ?? '')}</span>
                    {d.status && <Badge variant={d.status === 'final' ? 'success' : 'info'} size="sm">{t(`doc_statuses.${d.status as DocumentStatus}`, d.status)}</Badge>}
                  </div>
                </div>
                {d.file_url && (
                  <Button variant="outline" size="sm" className="text-xs" onClick={() => void openFile(d.file_url!)}>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /> {t('documents.open', 'Ochish')}
                  </Button>
                )}
                <Button variant="outline" size="sm" className="text-xs text-red-600 border-red-200" onClick={() => setConfirmDelete(d.id)} disabled={busy} aria-label={t('documents.delete_aria', 'Hujjatni oʻchirish')}>
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>

      {addOpen && <DocumentDialog isOpen={addOpen} onClose={() => setAddOpen(false)} />}
      <Dialog
        isOpen={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        title={t('documents.confirm_delete_title', 'Hujjatni oʻchirish')}
        description={t('documents.confirm_delete_desc', 'Bu amalni qaytarib boʻlmaydi.')}
        size="sm"
      >
        <div className="flex gap-2 justify-end">
          <Button variant="outline" onClick={() => setConfirmDelete(null)} disabled={busy}>{t('actions.cancel', 'Bekor qilish')}</Button>
          <Button
            variant="destructive"
            onClick={async () => {
              if (confirmDelete) {
                const ok = await remove(confirmDelete);
                if (ok) setConfirmDelete(null);
              }
            }}
            disabled={busy}
          >
            {busy && <Loader2 className="h-4 w-4 estate-spin" aria-hidden="true" />}
            {t('actions.delete', 'Oʻchirish')}
          </Button>
        </div>
      </Dialog>
    </Card>
  );
}

/* ── Will steps (real checklist) ── */
function WillStepsSection() {
  const { t } = useTranslation('estate');
  const { checklist, toggle, saving, loading, error, isSignedIn } = useEstateProgress();
  const steps = useMemo(
    () => WILL_STEP_KEYS.map((key, i) => ({ key, num: i + 1, icon: ['📖','👤','👨‍👩‍👧‍👦','🏠','💝','♿','🤝','👶','🕊️','✅','🔐'][i] ?? '📄' })),
    [],
  );
  const completed = steps.filter((s) => Boolean(checklist[s.key])).length;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-purple-50"><ScrollText className="h-5 w-5 text-purple-600" aria-hidden="true" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('will.title', 'Vasiyatnoma yaratish')}</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('will.subtitle', 'Bosqichma-bosqich, yumshoq yoʻl. Har bir qadamni belgilab boring.')}</p>
          </div>
        </div>
        {isSignedIn && !loading && !error && (
          <ProgressBar value={completed} max={steps.length} label={t('will.progress_label', 'Vasiyatnoma bosqichlari')} />
        )}
      </CardHeader>
      <CardContent>
        {!isSignedIn && <StateBlock variant="empty" message={t('will.sign_in', 'Bosqichlarni saqlash uchun tizimga kiring')} />}
        {isSignedIn && loading && <SkeletonRows rows={4} />}
        {isSignedIn && !loading && error && <StateBlock variant="error" message={t('will.error', 'Bosqichlarni yuklab boʻlmadi')} />}
        {isSignedIn && !loading && !error && (
          <div className="space-y-2">
            {steps.map((s) => (
              <ChecklistRow
                key={s.key}
                done={Boolean(checklist[s.key])}
                saving={saving}
                disabled={!isSignedIn}
                icon={s.icon}
                title={`${s.num}. ${t(`will.steps.${s.num}.title`, '')}`}
                desc={t(`will.steps.${s.num}.desc`, '')}
                onToggle={() => void toggle(s.key)}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ── Advance directives (real checklist) ── */
function DirectivesSection() {
  const { t } = useTranslation('estate');
  const { checklist, toggle, saving, loading, error, isSignedIn } = useEstateProgress();
  const items = [
    { key: DIRECTIVE_KEYS[0], icon: '📋' },
    { key: DIRECTIVE_KEYS[1], icon: '👩‍⚕️' },
    { key: DIRECTIVE_KEYS[2], icon: '🏠' },
    { key: DIRECTIVE_KEYS[3], icon: '🫀' },
  ];
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-blue-50"><Shield className="h-5 w-5 text-blue-600" aria-hidden="true" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('directives.title', "Oldindan tibbiy koʻrsatmalar")}</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('directives.subtitle', "Gapira olmasangiz — xohishlaringiz ma'lum boʻlsin")}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {!isSignedIn && <StateBlock variant="empty" message={t('directives.sign_in', 'Tanlovlarni saqlash uchun tizimga kiring')} />}
        {isSignedIn && loading && <SkeletonRows rows={2} />}
        {isSignedIn && !loading && error && <StateBlock variant="error" message={t('directives.error', 'Yuklab boʻlmadi')} />}
        {isSignedIn && !loading && !error && (
          <div className="grid sm:grid-cols-2 gap-2">
            {items.map((it, i) => (
              <ChecklistRow
                key={it.key}
                done={Boolean(checklist[it.key])}
                saving={saving}
                disabled={!isSignedIn}
                icon={it.icon}
                title={t(`directives.items.${i}.title`, '')}
                desc={t(`directives.items.${i}.desc`, '')}
                onToggle={() => void toggle(it.key)}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ── Digital legacy (real checklist) ── */
function DigitalLegacySection() {
  const { t } = useTranslation('estate');
  const { checklist, toggle, saving, loading, error, isSignedIn } = useEstateProgress();
  const items = [
    { key: DIGITAL_KEYS[0], emoji: '🌟' },
    { key: DIGITAL_KEYS[1], emoji: '📱' },
    { key: DIGITAL_KEYS[2], emoji: '📧' },
    { key: DIGITAL_KEYS[3], emoji: '☁️' },
    { key: DIGITAL_KEYS[4], emoji: '₿' },
  ];
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-cyan-50"><Key className="h-5 w-5 text-cyan-600" aria-hidden="true" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('digital.title', 'Raqamli meros')}</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('digital.subtitle', 'Onlayn hisoblar uchun rejani belgilab boring')}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {!isSignedIn && <StateBlock variant="empty" message={t('digital.sign_in', 'Rejani saqlash uchun tizimga kiring')} />}
        {isSignedIn && loading && <SkeletonRows rows={3} />}
        {isSignedIn && !loading && error && <StateBlock variant="error" message={t('digital.error', 'Yuklab boʻlmadi')} />}
        {isSignedIn && !loading && !error && (
          <div className="space-y-2">
            {items.map((it, i) => (
              <ChecklistRow
                key={it.key}
                done={Boolean(checklist[it.key])}
                saving={saving}
                disabled={!isSignedIn}
                icon={it.emoji}
                title={t(`digital.items.${i}.platform`, '')}
                desc={checklist[it.key] ? t('digital.planned', 'Reja belgilangan') : t('digital.unplanned', 'Belgilanmagan')}
                onToggle={() => void toggle(it.key)}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ── Legal review (persists choice + honest pending state) ── */
function LegalReviewSection() {
  const { t } = useTranslation('estate');
  const { checklist, setValue, saving, loading, error, isSignedIn } = useEstateProgress();
  const choice = (checklist[LEGAL_CHOICE_KEY] as string) || '';
  const tiers = [
    { key: 'free', icon: '⚡' },
    { key: 'standard', icon: '📋' },
    { key: 'full', icon: '🏛️' },
  ];
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-indigo-50"><Scale className="h-5 w-5 text-indigo-600" aria-hidden="true" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('legal.title', 'Huquqiy koʻrib chiqish')}</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('legal.subtitle', 'Afzal koʻrgan darajangizni belgilang')}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {!isSignedIn && <StateBlock variant="empty" message={t('legal.sign_in', 'Tanlovni saqlash uchun tizimga kiring')} />}
        {isSignedIn && loading && <SkeletonRows rows={1} />}
        {isSignedIn && !loading && error && <StateBlock variant="error" message={t('legal.error', 'Yuklab boʻlmadi')} />}
        {isSignedIn && !loading && !error && (
          <>
            <div className="grid sm:grid-cols-3 gap-3" role="radiogroup" aria-label={t('legal.title', 'Huquqiy koʻrib chiqish')}>
              {tiers.map((tier) => {
                const selected = choice === tier.key;
                return (
                  <button
                    key={tier.key}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    disabled={saving}
                    onClick={() => void setValue(LEGAL_CHOICE_KEY, selected ? '' : tier.key)}
                    className={cn(
                      'p-4 rounded-xl border text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 disabled:opacity-60',
                      selected ? 'ring-2 ring-purple-400 border-purple-200' : '',
                    )}
                    style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
                  >
                    <span className="text-2xl" aria-hidden="true">{tier.icon}</span>
                    <div className="font-medium text-sm mt-2" style={{ color: 'var(--theme-text)' }}>{t(`legal.tiers.${tier.key}.title`, tier.key)}</div>
                    <p className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>{t(`legal.tiers.${tier.key}.desc`, '')}</p>
                    {selected && <Badge variant="success" size="sm" className="mt-2">{t('legal.selected', 'Tanlandi')}</Badge>}
                  </button>
                );
              })}
            </div>
            {/* Honest state: the partner-lawyer network is not yet live. */}
            <div className="mt-3 flex items-start gap-2 p-3 rounded-lg" style={{ background: '#fffbeb', border: '1px solid #fde68a' }}>
              <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-xs" style={{ color: '#92400e' }}>{t('legal.pending', 'Eslatma: hamkor advokatlar tarmogʻi hali ishga tushmagan. Tanlovingiz saqlanadi va tarmoq faollashganda siz bilan bogʻlanamiz. Hozircha hech qanday toʻlov olinmaydi.')}</p>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

/* ── Grief support (real tel: link for crisis line) ── */
function GriefSupportSection() {
  const { t } = useTranslation('estate');
  const resources = [
    { i: 0, emoji: '📞', type: 'crisis', contact: CRISIS_LINE, tel: true },
    { i: 1, emoji: '🤝', type: 'group', contact: t('grief.items.1.contact', 'Har shanba 16:00'), tel: false },
    { i: 2, emoji: '🧒', type: 'special', contact: t('grief.items.2.contact', "Roʻyxatdan oʻting"), tel: false },
    { i: 3, emoji: '💬', type: 'individual', contact: t('grief.items.3.contact', 'Bogʻlaning'), tel: false },
  ];
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-rose-50"><HeartHandshake className="h-5 w-5 text-rose-600" aria-hidden="true" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('grief.title', 'Qaygʻu yordami')}</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('grief.subtitle', 'Yaqinlarini yoʻqotganlar uchun — siz yolgʻiz emassiz')}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {resources.map((r) => (
            <div key={r.i} className="flex items-center gap-3 p-3 rounded-xl border" style={{ borderColor: r.type === 'crisis' ? '#fca5a5' : 'var(--theme-border)', background: 'var(--theme-surface)' }}>
              <span className="text-xl" aria-hidden="true">{r.emoji}</span>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{t(`grief.items.${r.i}.title`, '')}</div>
                <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{t(`grief.items.${r.i}.desc`, '')}</p>
              </div>
              <Badge variant={r.type === 'crisis' ? 'error' : 'info'} size="sm">{t(`grief.types.${r.type}`, r.type)}</Badge>
              {r.tel ? (
                <a
                  href={`tel:${r.contact}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-700 underline rounded-md px-2 py-1 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                  aria-label={t('grief.call_aria', { defaultValue: 'Inqiroz liniyasiga qoʻngʻiroq qilish: {{num}}', num: r.contact })}
                >
                  <Phone className="h-4 w-4" aria-hidden="true" /> {r.contact}
                </a>
              ) : (
                <span className="text-xs font-medium shrink-0" style={{ color: 'var(--theme-text)' }}>{r.contact}</span>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Sections overview (real per-section progress) ── */
function SectionsOverview() {
  const { t } = useTranslation('estate');
  const { checklist } = useEstateProgress();

  // Section progress derived from the underlying checklist keys it aggregates.
  const groups: { key: string; emoji: string; keys: string[] }[] = [
    { key: SECTION_KEYS[0], emoji: '📜', keys: WILL_STEP_KEYS },
    { key: SECTION_KEYS[1], emoji: '🏥', keys: [...DIRECTIVE_KEYS] },
    { key: SECTION_KEYS[2], emoji: '🛡️', keys: ['section.trust.started'] },
    { key: SECTION_KEYS[3], emoji: '💾', keys: [...DIGITAL_KEYS] },
    { key: SECTION_KEYS[4], emoji: '👨‍👩‍👧', keys: ['section.guardian.started'] },
    { key: SECTION_KEYS[5], emoji: '🕊️', keys: ['section.funeral.started'] },
  ];

  return (
    <div>
      <h2 className="text-lg font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--theme-text)' }}>
        <FileText className="h-5 w-5 text-purple-600" aria-hidden="true" /> {t('sections.title', "Reja boʻlimlari")}
      </h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {groups.map((g, i) => {
          const done = g.keys.filter((k) => Boolean(checklist[k])).length;
          const total = g.keys.length;
          return (
            <div key={g.key} className="p-4 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
              <span className="text-2xl" aria-hidden="true">{g.emoji}</span>
              <h3 className="font-semibold text-sm mt-2" style={{ color: 'var(--theme-text)' }}>{t(`sections.items.${i}.title`, '')}</h3>
              <p className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>{t(`sections.items.${i}.desc`, '')}</p>
              <ProgressBar value={done} max={total} label={t(`sections.items.${i}.title`, '')} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── Personal notes (free text, persisted) ── */
function NotesSection() {
  const { t } = useTranslation('estate');
  const { notes, setNotes, saving, loading, isSignedIn } = useEstateProgress();
  const [draft, setDraft] = useState<string | null>(null);
  const value = draft ?? notes;

  if (!isSignedIn) return null;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-purple-50"><Heart className="h-5 w-5 text-purple-600" aria-hidden="true" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('notes.title', 'Shaxsiy eslatmalar')}</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('notes.subtitle', 'Oilangiz uchun xabar yoki koʻrsatmalar')}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <SkeletonRows rows={1} />
        ) : (
          <>
            <label htmlFor="es-notes" className="estate-visually-hidden">{t('notes.title', 'Shaxsiy eslatmalar')}</label>
            <textarea
              id="es-notes"
              value={value}
              onChange={(e) => setDraft(e.target.value)}
              rows={4}
              maxLength={5000}
              className="w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
              style={{ borderColor: 'var(--theme-border)' }}
              placeholder={t('notes.placeholder', 'Bu yerda yozing...')}
            />
            <div className="flex justify-end mt-2">
              <Button
                onClick={async () => { const ok = await setNotes(value); if (ok) setDraft(null); }}
                disabled={saving || draft === null}
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                {saving && <Loader2 className="h-4 w-4 estate-spin" aria-hidden="true" />}
                <Save className="h-4 w-4" aria-hidden="true" /> {t('actions.save', 'Saqlash')}
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

/* ── Main page ── */
export function EstatePlanningPage() {
  const { t } = useTranslation('estate');

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Hero */}
      <header className="rounded-2xl overflow-hidden p-6 md:p-8" style={{ background: 'linear-gradient(135deg, #3b0764 0%, #581c87 40%, #7e22ce 100%)' }}>
        <div className="flex items-center gap-2 mb-2">
          <ScrollText className="h-6 w-6 text-purple-300" aria-hidden="true" />
          <Badge variant="info" size="sm" className="bg-purple-400/20 text-purple-200 border-purple-400/30">{t('hero.badge', 'Meros rejasi')}</Badge>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">{t('hero.title', 'Vasiyat va Meros Rejalashtirish')}</h1>
        <p className="text-purple-200 max-w-2xl text-sm">{t('hero.subtitle', "Oilangizning kelajagini tayyorlash — tinchlik va qadr-qimmat bilan. Oʻz vaqtingizda, oʻz surʼatingizda.")}</p>
        <div className="flex gap-3 mt-4 flex-wrap">
          <a href="#estate-will" className="inline-flex items-center gap-2 rounded-lg bg-purple-500 hover:bg-purple-600 text-white px-5 min-h-[44px] text-base font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-purple-300 transition-colors">
            <ScrollText className="h-4 w-4" aria-hidden="true" /> {t('hero.will_cta', 'Vasiyatnoma')}
          </a>
          <a href="#estate-directives" className="inline-flex items-center gap-2 rounded-lg border-2 border-purple-400/50 text-purple-200 hover:bg-purple-400/10 px-5 min-h-[44px] text-base font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-purple-300 transition-colors">
            <Shield className="h-4 w-4" aria-hidden="true" /> {t('hero.directives_cta', "Tibbiy koʻrsatmalar")}
          </a>
        </div>
      </header>

      <SensitiveIntro />
      <SectionsOverview />

      <div id="estate-will" style={{ scrollMarginTop: '1rem' }}><WillStepsSection /></div>
      <div id="estate-directives" style={{ scrollMarginTop: '1rem' }}><DirectivesSection /></div>
      <DigitalLegacySection />
      <DocumentsSection />
      <LegalReviewSection />
      <NotesSection />
      <GriefSupportSection />

      {/* Cultural sensitivity */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <Flower2 className="h-5 w-5 text-purple-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
              <p className="font-medium mb-1" style={{ color: 'var(--theme-text)' }}>{t('cultural.title', 'Madaniy va diniy hurmat')}</p>
              <p>{t('cultural.body', "Bu modul islomiy meros huquqlarini hurmat qiladi. Fuqarolik qonunchiligi va shariatga mos variantlar taqdim etiladi. Barcha maʼlumotlar maxfiy saqlanadi.")}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
