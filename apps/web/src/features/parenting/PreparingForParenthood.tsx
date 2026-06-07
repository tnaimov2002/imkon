import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  loadParentProfile,
  readChecklist,
  saveChecklist,
  type ParentProfileRow,
  type ChecklistState,
} from './parentingApi';

interface Props { onBack: () => void; }

const TOPIC_KEYS = [
  { key: 'Genetic', emoji: '🧬', color: '#ede9fe' },
  { key: 'Pregnancy', emoji: '🤰', color: '#dbeafe' },
  { key: 'Birth', emoji: '👶', color: '#d1fae5' },
  { key: 'Postpartum', emoji: '🤱', color: '#fef3c7' },
  { key: 'Financial', emoji: '💰', color: '#fce7f3' },
  { key: 'Support', emoji: '🤝', color: '#ccfbf1' },
  { key: 'Honesty', emoji: '💬', color: '#fff7ed' },
  { key: 'Celebrate', emoji: '🎉', color: '#f0fdf4' },
] as const;

const CHECK_ITEMS = ['check1', 'check2', 'check3', 'check4', 'check5', 'check6', 'check7', 'check8'] as const;

export function PreparingForParenthood({ onBack }: Props) {
  const { t } = useTranslation('parenting');
  const { user } = useAuth();
  const headingRef = useRef<HTMLHeadingElement>(null);

  const [profile, setProfile] = useState<ParentProfileRow | null>(null);
  const [checklist, setChecklist] = useState<ChecklistState>({});
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => { headingRef.current?.focus(); }, []);

  useEffect(() => {
    if (!user?.id) return;
    let active = true;
    void (async () => {
      const { data } = await loadParentProfile(user.id);
      if (!active) return;
      setProfile(data);
      setChecklist(readChecklist(data));
    })();
    return () => { active = false; };
  }, [user?.id]);

  const toggle = async (key: string) => {
    if (!user?.id) { toast.error(t('preparingScreen.checklistLoginRequired')); return; }
    if (saving) return;

    const previous = checklist;
    const next = { ...checklist, [key]: !checklist[key] };
    setChecklist(next); // optimistic
    setSaving(true);
    setStatusMsg('');

    const { data, error } = await saveChecklist(user.id, profile, next);
    setSaving(false);
    if (error) {
      setChecklist(previous); // rollback
      toast.error(t('preparingScreen.checklistSaveError'));
    } else {
      if (data) setProfile(data);
      setStatusMsg(t('preparingScreen.checklistSaved'));
    }
  };

  const doneCount = CHECK_ITEMS.filter((k) => checklist[k]).length;

  return (
    <div>
      <button type="button" className="pr-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>

      <div style={{ background: 'linear-gradient(135deg, #f0fdf4, #d1fae5)', borderRadius: '16px', padding: '1.5rem', border: '1.5px solid #a7f3d0', marginBottom: '2rem' }}>
        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }} aria-hidden="true">🌱</div>
        <h1 ref={headingRef} tabIndex={-1} className="pr-screen-heading" style={{ fontWeight: 800, fontSize: '1.3rem', color: '#065f46', marginBottom: '0.5rem' }}>
          {t('preparingScreen.title')}
        </h1>
        <p style={{ fontSize: '0.85rem', color: '#047857', lineHeight: 1.6 }}>{t('preparingScreen.intro')}</p>
      </div>

      <div className="pr-section">
        <h2 className="pr-section-title">{t('preparingScreen.topicsTitle')}</h2>
        <div className="pr-grid">
          {TOPIC_KEYS.map((tk) => (
            <article key={tk.key} className="pr-card-static" aria-label={t(`preparingScreen.topic${tk.key}`)}>
              <div className="pr-card-banner" style={{ background: tk.color }} aria-hidden="true">{tk.emoji}</div>
              <div className="pr-card-body">
                <div className="pr-card-title">{t(`preparingScreen.topic${tk.key}`)}</div>
                <div className="pr-card-desc">{t(`preparingScreen.topic${tk.key}Desc`)}</div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="pr-section">
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
          <h2 className="pr-section-title">{t('preparingScreen.checklistTitle')}</h2>
          <span style={{ fontSize: '0.78rem', color: '#6b7280' }}>{t('preparingScreen.progress', { done: doneCount, total: CHECK_ITEMS.length })}</span>
        </div>
        <p style={{ fontSize: '0.75rem', color: '#9ca3af', margin: '0 0 0.6rem' }}>{t('preparingScreen.checklistHint')}</p>

        <div style={{ background: 'white', borderRadius: '14px', padding: '1.25rem', border: '1.5px solid #f3f4f6' }}>
          {CHECK_ITEMS.map((ck, i) => {
            const checked = Boolean(checklist[ck]);
            return (
              <label key={ck} className="pr-check-row" style={{ borderBottom: i < CHECK_ITEMS.length - 1 ? '1px solid #f9fafb' : 'none' }}>
                <input
                  type="checkbox"
                  className="pr-checkbox"
                  checked={checked}
                  disabled={saving}
                  onChange={() => void toggle(ck)}
                />
                <span style={{ fontSize: '0.85rem', color: '#374151' }}>{t(`preparingScreen.${ck}`)}</span>
                {checked && <Check size={15} style={{ color: '#16a34a', marginLeft: 'auto' }} aria-hidden="true" />}
              </label>
            );
          })}
          <div aria-live="polite" className="pr-visually-hidden">{statusMsg}</div>
          {saving && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', color: '#9ca3af', marginTop: '0.6rem' }}>
              <Loader2 size={13} className="motion-safe:animate-spin" aria-hidden="true" /> {t('common.loading')}
            </div>
          )}
        </div>
      </div>

      <div style={{ textAlign: 'center', padding: '1.5rem', background: 'linear-gradient(135deg, #fff1f2, #fce7f3)', borderRadius: '16px', border: '1.5px solid #fecdd3' }}>
        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }} aria-hidden="true">❤️</div>
        <p style={{ fontWeight: 700, color: '#9f1239', fontSize: '0.95rem', marginBottom: '0.3rem' }}>{t('preparingScreen.encourageTitle')}</p>
        <p style={{ fontSize: '0.8rem', color: '#be123c' }}>{t('preparingScreen.encourageBody')}</p>
      </div>
    </div>
  );
}
