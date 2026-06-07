import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Save, Download, Trash2, ShieldCheck, Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/AuthProvider';
import { Dialog } from '@/components/ui/Dialog';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmoSwitch, EmoNotice } from './EmotionStates';
import {
  loadConfig,
  saveConfig,
  buildExport,
  deleteAllData,
  downloadJson,
  isSensitiveSource,
  EMOTION_SOURCES,
  DEFAULT_CONFIG,
  type EmotionConfig,
  type EmotionSource,
} from './emotionApi';

interface Props {
  onBack: () => void;
}

export function EmotionSettings({ onBack }: Props) {
  const { t } = useTranslation('emotion-aware');
  const { user } = useAuth();

  const [config, setConfig] = useState<EmotionConfig>(DEFAULT_CONFIG);
  const [loading, setLoading] = useState(true);
  const [backendMissing, setBackendMissing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const confirmWord = t('settingsScreen.deleteConfirmWord');

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const res = await loadConfig(user.id);
    setConfig(res.data);
    setBackendMissing(res.backendMissing);
    if (res.error && !res.backendMissing) {
      toast.error(t('settingsScreen.loadError'));
    }
    setLoading(false);
  }, [user, t]);

  useEffect(() => {
    void load();
  }, [load]);

  const toggleMaster = useCallback((next: boolean) => {
    setConfig((c) => ({ ...c, enabled: next }));
  }, []);

  const toggleSource = useCallback((source: EmotionSource, next: boolean) => {
    setConfig((c) => {
      const set = new Set(c.enabledSources);
      if (next) set.add(source);
      else set.delete(source);
      return { ...c, enabledSources: Array.from(set) };
    });
  }, []);

  const handleSave = useCallback(async () => {
    if (!user || saving) return;
    setSaving(true);
    const res = await saveConfig(user.id, {
      enabled: config.enabled,
      enabledSources: config.enabledSources,
      cameraPermission: config.enabledSources.includes('camera'),
      microphonePermission: config.enabledSources.includes('voice'),
      dataRetentionDays: config.dataRetentionDays,
    });
    setSaving(false);
    if (res.backendMissing) {
      setBackendMissing(true);
      toast.error(t('backendMissing.title'));
      return;
    }
    if (res.error) {
      toast.error(t('settingsScreen.saveError'));
      return;
    }
    toast.success(t('settingsScreen.saved'));
    setStatusMsg(t('settingsScreen.saved'));
  }, [user, saving, config, t]);

  const handleExport = useCallback(async () => {
    if (!user || exporting) return;
    setExporting(true);
    const res = await buildExport(user.id);
    setExporting(false);
    if (res.backendMissing) {
      setBackendMissing(true);
      toast.error(t('backendMissing.title'));
      return;
    }
    if (!res.data) {
      toast.error(t('settingsScreen.exportError'));
      return;
    }
    downloadJson(res.data, `imkon-emotion-data-${new Date().toISOString().slice(0, 10)}.json`);
    toast.success(t('settingsScreen.exportDone'));
    setStatusMsg(t('settingsScreen.exportDone'));
  }, [user, exporting, t]);

  const handleDelete = useCallback(async () => {
    if (!user || deleting) return;
    if (confirmText.trim() !== confirmWord) return;
    setDeleting(true);
    const res = await deleteAllData(user.id);
    setDeleting(false);
    if (res.backendMissing) {
      setBackendMissing(true);
      toast.error(t('backendMissing.title'));
      return;
    }
    if (res.error) {
      toast.error(t('settingsScreen.deleteError'));
      return;
    }
    setDeleteOpen(false);
    setConfirmText('');
    setConfig(DEFAULT_CONFIG);
    toast.success(t('settingsScreen.deleteSuccess'));
    setStatusMsg(t('settingsScreen.deleteSuccess'));
  }, [user, deleting, confirmText, confirmWord, t]);

  return (
    <div>
      <button className="emo-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('back')}
      </button>
      <h1 className="emo-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>
        {t('settingsScreen.title')}
      </h1>
      <p style={{ color: '#4b5563', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
        {t('settingsScreen.subtitle')}
      </p>

      {/* aria-live status region for non-toast confirmations */}
      <div aria-live="polite" className="emo-sr-only">{statusMsg}</div>

      {loading ? (
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-40 w-full rounded-2xl" />
          <Skeleton className="h-32 w-full rounded-2xl" />
        </div>
      ) : backendMissing ? (
        <EmoNotice
          icon="🔌"
          tone="info"
          title={t('backendMissing.title')}
          body={t('backendMissing.body')}
        />
      ) : (
        <>
          {/* Master toggle */}
          <div
            style={{
              background: config.enabled ? '#ecfdf5' : '#f9fafb',
              borderRadius: 16,
              padding: '1rem',
              border: `1.5px solid ${config.enabled ? '#a7f3d0' : '#e5e7eb'}`,
              marginBottom: '1.5rem',
              display: 'flex',
              gap: '0.75rem',
              alignItems: 'center',
            }}
          >
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827' }} id="emo-master-label">
                {t('settingsScreen.masterTitle')}
              </div>
              <div style={{ fontSize: '0.78rem', color: '#4b5563' }} id="emo-master-desc">
                {config.enabled ? t('settingsScreen.masterOn') : t('settingsScreen.masterOff')}
              </div>
            </div>
            <EmoSwitch
              checked={config.enabled}
              onChange={toggleMaster}
              label={t('settingsScreen.masterTitle')}
              id="emo-master-switch"
              describedById="emo-master-desc"
            />
          </div>

          {/* Detection sources */}
          <div className="emo-section">
            <h2 className="emo-section-title" style={{ fontSize: '0.95rem' }}>
              {t('settingsScreen.sourcesTitle')}
            </h2>
            <p style={{ fontSize: '0.78rem', color: '#4b5563', marginBottom: '0.75rem' }}>
              {t('settingsScreen.sourcesHint')}
            </p>
            {EMOTION_SOURCES.map((source) => {
              const checked = config.enabledSources.includes(source);
              const sensitive = isSensitiveSource(source);
              const descId = `emo-src-desc-${source}`;
              return (
                <div
                  key={source}
                  style={{
                    background: 'white',
                    borderRadius: 14,
                    padding: '0.85rem 1rem',
                    border: '1.5px solid #f3f4f6',
                    marginBottom: '0.5rem',
                    display: 'flex',
                    gap: '0.75rem',
                    alignItems: 'center',
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#111827' }}>
                      {t(`sources.${source}`)}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: '#4b5563' }} id={descId}>
                      {t(`sources.${source}Desc`)}
                    </div>
                    <div style={{ display: 'inline-flex', gap: '0.3rem', marginTop: '0.25rem' }}>
                      {sensitive ? (
                        <span className="emo-badge emo-badge-violet">
                          <Lock size={11} aria-hidden="true" /> {t('settingsScreen.needsPermission')}
                        </span>
                      ) : (
                        <span className="emo-badge emo-badge-green">
                          <ShieldCheck size={11} aria-hidden="true" /> {t('settingsScreen.safe')}
                        </span>
                      )}
                    </div>
                  </div>
                  <EmoSwitch
                    checked={checked}
                    onChange={(next) => toggleSource(source, next)}
                    label={t(`sources.${source}`)}
                    describedById={descId}
                  />
                </div>
              );
            })}
          </div>

          {/* Data retention */}
          <div className="emo-section">
            <h2 className="emo-section-title" style={{ fontSize: '0.95rem' }}>
              {t('settingsScreen.retentionTitle')}
            </h2>
            <div style={{ background: 'white', borderRadius: 14, padding: '1rem', border: '1.5px solid #f3f4f6' }}>
              <label
                htmlFor="emo-retention"
                style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#111827', marginBottom: '0.4rem' }}
              >
                {t('settingsScreen.retentionLabel')}
              </label>
              <input
                id="emo-retention"
                type="number"
                min={1}
                max={365}
                value={config.dataRetentionDays}
                onChange={(e) =>
                  setConfig((c) => ({ ...c, dataRetentionDays: Math.max(1, Math.min(365, Number(e.target.value) || 1)) }))
                }
                style={{
                  width: 120,
                  padding: '0.5rem 0.75rem',
                  borderRadius: 10,
                  border: '1.5px solid #d1d5db',
                  fontSize: '0.85rem',
                  minHeight: 44,
                }}
              />
              <p style={{ fontSize: '0.74rem', color: '#4b5563', marginTop: '0.5rem' }}>
                {t('settingsScreen.retentionNote')}
              </p>
              <div style={{ fontSize: '0.74rem', color: '#6b7280', marginTop: '0.5rem' }}>
                {t('settingsScreen.lastCalibrated')}:{' '}
                <strong>
                  {config.lastCalibratedAt
                    ? new Date(config.lastCalibratedAt).toLocaleString()
                    : t('settingsScreen.never')}
                </strong>
              </div>
            </div>
          </div>

          {/* Save */}
          <button
            className="emo-btn emo-btn-primary"
            onClick={handleSave}
            disabled={saving}
            style={{ width: '100%', marginBottom: '1.5rem' }}
          >
            <Save size={16} aria-hidden="true" /> {saving ? t('settingsScreen.saving') : t('settingsScreen.save')}
          </button>

          {/* My data: export + delete */}
          <div className="emo-section">
            <h2 className="emo-section-title" style={{ fontSize: '0.95rem' }}>
              {t('settingsScreen.dataTitle')}
            </h2>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                className="emo-btn emo-btn-outline"
                onClick={handleExport}
                disabled={exporting}
                style={{ flex: '1 1 160px' }}
              >
                <Download size={16} aria-hidden="true" />{' '}
                {exporting ? t('settingsScreen.exporting') : t('settingsScreen.export')}
              </button>
              <button
                className="emo-btn"
                onClick={() => setDeleteOpen(true)}
                style={{ background: '#dc2626', color: 'white', flex: '1 1 160px' }}
              >
                <Trash2 size={16} aria-hidden="true" /> {t('settingsScreen.deleteAll')}
              </button>
            </div>
          </div>
        </>
      )}

      {/* Delete confirmation dialog (typed confirmation) */}
      <Dialog
        isOpen={deleteOpen}
        onClose={() => {
          setDeleteOpen(false);
          setConfirmText('');
        }}
        title={t('settingsScreen.deleteTitle')}
        description={t('settingsScreen.deleteDesc')}
        size="md"
      >
        <label
          htmlFor="emo-delete-confirm"
          style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#111827', marginBottom: '0.4rem' }}
        >
          {t('settingsScreen.deleteConfirmLabel')}
        </label>
        <input
          id="emo-delete-confirm"
          type="text"
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          autoComplete="off"
          style={{
            width: '100%',
            padding: '0.6rem 0.75rem',
            borderRadius: 10,
            border: '1.5px solid #d1d5db',
            fontSize: '0.9rem',
            minHeight: 44,
            marginBottom: '1rem',
          }}
        />
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            className="emo-btn emo-btn-outline"
            onClick={() => {
              setDeleteOpen(false);
              setConfirmText('');
            }}
            style={{ flex: 1 }}
          >
            {t('settingsScreen.deleteCancel')}
          </button>
          <button
            className="emo-btn"
            onClick={handleDelete}
            disabled={deleting || confirmText.trim() !== confirmWord}
            style={{
              background: '#dc2626',
              color: 'white',
              flex: 1,
              opacity: confirmText.trim() !== confirmWord ? 0.5 : 1,
            }}
          >
            <Trash2 size={16} aria-hidden="true" />{' '}
            {deleting ? t('settingsScreen.deleting') : t('settingsScreen.deleteConfirmButton')}
          </button>
        </div>
      </Dialog>
    </div>
  );
}
