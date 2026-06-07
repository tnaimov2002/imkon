import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Plus, Trash2, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/AuthProvider';
import { Skeleton } from '@/components/ui/Skeleton';
import { Dialog } from '@/components/ui/Dialog';
import { TwinNotice } from './TwinStates';
import {
  fetchAdvocacy,
  createAdvocacy,
  deleteAdvocacy,
  type AdvocacyRow,
} from './twinApi';

interface Props {
  onBack: () => void;
}

function asStringArray(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((x): x is string => typeof x === 'string');
}

export function AdvocacyPreparation({ onBack }: Props) {
  const { t } = useTranslation('digital-twin');
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [backendMissing, setBackendMissing] = useState(false);
  const [rows, setRows] = useState<AdvocacyRow[]>([]);

  const [formOpen, setFormOpen] = useState(false);
  const [situation, setSituation] = useState('');
  const [goals, setGoals] = useState<string[]>([]);
  const [goalDraft, setGoalDraft] = useState('');
  const [points, setPoints] = useState<string[]>([]);
  const [pointDraft, setPointDraft] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const res = await fetchAdvocacy(user.id);
    if (res.backendMissing) {
      setBackendMissing(true);
      setLoading(false);
      return;
    }
    if (res.error) toast.error(t('advocacyScreen.loadError'));
    setRows(res.data);
    setLoading(false);
  }, [user, t]);

  useEffect(() => {
    void load();
  }, [load]);

  const resetForm = useCallback(() => {
    setSituation('');
    setGoals([]);
    setGoalDraft('');
    setPoints([]);
    setPointDraft('');
    setFormOpen(false);
  }, []);

  const handleSave = useCallback(async () => {
    if (!user || saving) return;
    setSaving(true);
    const res = await createAdvocacy(user.id, { situation, goals, talkingPoints: points });
    setSaving(false);
    if (res.backendMissing) {
      toast.error(t('backendMissing.title'));
      return;
    }
    if (res.error || !res.data) {
      toast.error(t('advocacyScreen.saveError'));
      return;
    }
    toast.success(t('advocacyScreen.saved'));
    setRows((prev) => [res.data as AdvocacyRow, ...prev]);
    resetForm();
  }, [user, saving, situation, goals, points, t, resetForm]);

  const handleDelete = useCallback(async () => {
    if (!deleteId || deleting) return;
    setDeleting(true);
    const res = await deleteAdvocacy(deleteId);
    setDeleting(false);
    if (res.error) {
      toast.error(t('advocacyScreen.deleteError'));
      return;
    }
    toast.success(t('advocacyScreen.deleted'));
    setRows((prev) => prev.filter((r) => r.id !== deleteId));
    setDeleteId(null);
  }, [deleteId, deleting, t]);

  return (
    <div>
      <button className="twin-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('back')}
      </button>
      <h1 className="twin-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>{t('advocacyScreen.title')}</h1>
      <p style={{ color: '#4b5563', fontSize: '0.85rem', marginBottom: '1.5rem' }}>{t('advocacyScreen.subtitle')}</p>

      {!loading && !backendMissing && (
        <button className="twin-btn twin-btn-primary" onClick={() => setFormOpen(true)} style={{ marginBottom: '1rem' }}>
          <Plus size={16} aria-hidden="true" /> {t('advocacyScreen.newPrep')}
        </button>
      )}

      {loading ? (
        <div style={{ display: 'grid', gap: '0.5rem' }}>
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      ) : backendMissing ? (
        <TwinNotice icon="🔌" tone="info" title={t('backendMissing.title')} body={t('backendMissing.body')} />
      ) : rows.length === 0 ? (
        <TwinNotice icon="📋" tone="neutral" title={t('advocacyScreen.title')} body={t('advocacyScreen.empty')} />
      ) : (
        rows.map((row) => {
          const rowGoals = asStringArray(row.goals);
          const rowPoints = asStringArray(row.talking_points);
          return (
            <div key={row.id} style={{ background: 'white', borderRadius: 14, padding: '1rem', border: '1.5px solid #f3f4f6', marginBottom: '0.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827', flex: 1 }}>{row.situation_description}</div>
                <button
                  onClick={() => setDeleteId(row.id)}
                  aria-label={t('advocacyScreen.delete')}
                  className="twin-btn"
                  style={{ background: 'transparent', color: '#dc2626', padding: '0.25rem', minHeight: 'auto' }}
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </div>
              {rowGoals.length > 0 && (
                <div style={{ marginTop: '0.5rem' }}>
                  <div style={{ fontSize: '0.76rem', fontWeight: 600, color: '#0f766e' }}>{t('advocacyScreen.goals')}</div>
                  <ul style={{ margin: '0.2rem 0 0', paddingLeft: '1.1rem', fontSize: '0.8rem', color: '#4b5563', lineHeight: 1.5 }}>
                    {rowGoals.map((g, i) => <li key={i}>{g}</li>)}
                  </ul>
                </div>
              )}
              {rowPoints.length > 0 && (
                <div style={{ marginTop: '0.5rem' }}>
                  <div style={{ fontSize: '0.76rem', fontWeight: 600, color: '#0f766e' }}>{t('advocacyScreen.points')}</div>
                  <ul style={{ margin: '0.2rem 0 0', paddingLeft: '1.1rem', fontSize: '0.8rem', color: '#4b5563', lineHeight: 1.5 }}>
                    {rowPoints.map((p, i) => <li key={i}>{p}</li>)}
                  </ul>
                </div>
              )}
            </div>
          );
        })
      )}

      {/* New preparation dialog */}
      <Dialog isOpen={formOpen} onClose={resetForm} title={t('advocacyScreen.newPrep')} size="lg">
        <label htmlFor="twin-situation" style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#111827', marginBottom: '0.3rem' }}>
          {t('advocacyScreen.situationLabel')}
        </label>
        <textarea
          id="twin-situation"
          value={situation}
          onChange={(e) => setSituation(e.target.value)}
          placeholder={t('advocacyScreen.situationPlaceholder')}
          rows={2}
          style={{ width: '100%', padding: '0.6rem 0.75rem', borderRadius: 10, border: '1.5px solid #d1d5db', fontSize: '0.85rem', marginBottom: '1rem' }}
        />

        <ChipEditor
          label={t('advocacyScreen.goalsLabel')}
          placeholder={t('advocacyScreen.goalPlaceholder')}
          addLabel={t('advocacyScreen.addItem')}
          items={goals}
          draft={goalDraft}
          setDraft={setGoalDraft}
          onAdd={(v) => setGoals((g) => [...g, v])}
          onRemove={(i) => setGoals((g) => g.filter((_, idx) => idx !== i))}
        />
        <ChipEditor
          label={t('advocacyScreen.pointsLabel')}
          placeholder={t('advocacyScreen.pointPlaceholder')}
          addLabel={t('advocacyScreen.addItem')}
          items={points}
          draft={pointDraft}
          setDraft={setPointDraft}
          onAdd={(v) => setPoints((p) => [...p, v])}
          onRemove={(i) => setPoints((p) => p.filter((_, idx) => idx !== i))}
        />

        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
          <button className="twin-btn twin-btn-outline" onClick={resetForm} style={{ flex: 1 }}>{t('advocacyScreen.cancel')}</button>
          <button className="twin-btn twin-btn-primary" onClick={handleSave} disabled={saving || situation.trim().length < 3} style={{ flex: 1, opacity: situation.trim().length < 3 ? 0.5 : 1 }}>
            {saving ? t('advocacyScreen.saving') : t('advocacyScreen.save')}
          </button>
        </div>
      </Dialog>

      {/* Delete confirmation dialog */}
      <Dialog isOpen={deleteId !== null} onClose={() => setDeleteId(null)} title={t('advocacyScreen.deleteTitle')} description={t('advocacyScreen.deleteDesc')} size="sm">
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="twin-btn twin-btn-outline" onClick={() => setDeleteId(null)} style={{ flex: 1 }}>{t('advocacyScreen.cancel')}</button>
          <button className="twin-btn" onClick={handleDelete} disabled={deleting} style={{ background: '#dc2626', color: 'white', flex: 1 }}>
            <Trash2 size={16} aria-hidden="true" /> {t('advocacyScreen.deleteConfirm')}
          </button>
        </div>
      </Dialog>
    </div>
  );
}

interface ChipEditorProps {
  label: string;
  placeholder: string;
  addLabel: string;
  items: string[];
  draft: string;
  setDraft: (v: string) => void;
  onAdd: (v: string) => void;
  onRemove: (index: number) => void;
}

function ChipEditor({ label, placeholder, addLabel, items, draft, setDraft, onAdd, onRemove }: ChipEditorProps) {
  const add = () => {
    const v = draft.trim();
    if (!v) return;
    onAdd(v);
    setDraft('');
  };
  return (
    <div style={{ marginBottom: '1rem' }}>
      <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#111827', marginBottom: '0.3rem' }}>{label}</div>
      <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.4rem' }}>
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={placeholder}
          aria-label={label}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add();
            }
          }}
          style={{ flex: 1, padding: '0.5rem 0.7rem', borderRadius: 10, border: '1.5px solid #d1d5db', fontSize: '0.82rem', minHeight: 44 }}
        />
        <button type="button" className="twin-btn twin-btn-outline" onClick={add} disabled={!draft.trim()}>{addLabel}</button>
      </div>
      {items.length > 0 && (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
          {items.map((item, i) => (
            <li key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', background: '#f0fdfa', borderRadius: 999, padding: '0.2rem 0.6rem', fontSize: '0.78rem', color: '#115e59' }}>
              {item}
              <button type="button" onClick={() => onRemove(i)} aria-label={`Remove ${item}`} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#0f766e', display: 'inline-flex' }}>
                <X size={12} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
