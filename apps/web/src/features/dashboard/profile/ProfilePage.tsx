import { useState, useCallback, useEffect, useRef, type ReactNode, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  User, Shield, Briefcase, Award, Link2, Heart,
  Camera, Save, CheckCircle, AlertTriangle,
  ChevronRight, Download, Trash2, Key,
  Smartphone, Globe, Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Tabs } from '@/components/ui/Tabs';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Dialog } from '@/components/ui/Dialog';
import { Link } from 'react-router-dom';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  fetchMyProfile, upsertMyProfile, uploadAvatar, updatePassword,
  requestAccountDeletion, fetchConnections,
  AVATAR_ACCEPTED_TYPES, AVATAR_MAX_BYTES, DELETION_COOLING_OFF_DAYS,
  type FederatedConnection,
} from '../dashboardApi';

/* ── Uzbekistan region value keys (labels via i18n regions.*) ── */
const UZ_REGION_KEYS = [
  'tashkent_city', 'tashkent', 'andijan', 'bukhara', 'fergana', 'jizzakh',
  'khorezm', 'namangan', 'navoi', 'kashkadarya', 'samarkand', 'sirdarya',
  'surkhandarya', 'karakalpakstan',
] as const;

const DISABILITY_CATEGORY_KEYS = ['visual', 'hearing', 'motor', 'cognitive', 'speech', 'chronic'] as const;

type SaveState = 'idle' | 'saving' | 'saved' | 'error';
type PwState = 'idle' | 'saving';

const DELETE_CONFIRM_WORD_KEY = 'profile.security.deleteConfirmWord';

export function ProfilePage() {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const userId = user?.id ?? null;

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>('idle');

  // Personal info state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [bio, setBio] = useState('');
  const [region, setRegion] = useState('');
  const [city, setCity] = useState('');
  const [dob, setDob] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  // Disability state (single category — matches user_profiles.disability_category)
  const [disabilityCategory, setDisabilityCategory] = useState('');

  // Avatar upload
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [avatarUploading, setAvatarUploading] = useState(false);

  // Password change
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwState, setPwState] = useState<PwState>('idle');

  // Delete account dialog
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [deleting, setDeleting] = useState(false);

  // Connections
  const [connections, setConnections] = useState<FederatedConnection[] | null>(null);
  const [connError, setConnError] = useState<string | null>(null);

  /* ── Hydrate profile on mount ── */
  const loadProfile = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setLoadError(null);
    try {
      const profile = await fetchMyProfile(userId);
      if (profile) {
        setFullName(profile.full_name ?? (user?.user_metadata?.full_name as string) ?? '');
        setPhone(profile.phone ?? '');
        setBio(profile.bio ?? '');
        setRegion(profile.region ?? '');
        setCity(profile.city ?? '');
        setDob(profile.date_of_birth ?? '');
        setDisabilityCategory(profile.disability_category ?? '');
        setAvatarUrl(profile.avatar_url ?? null);
      } else {
        setFullName((user?.user_metadata?.full_name as string) ?? '');
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : t('states.error'));
    } finally {
      setLoading(false);
    }
  }, [userId, user, t]);

  useEffect(() => { void loadProfile(); }, [loadProfile]);

  /* ── Connections load on mount ── */
  useEffect(() => {
    let active = true;
    fetchConnections()
      .then((rows) => { if (active) setConnections(rows); })
      .catch((err: unknown) => { if (active) setConnError(err instanceof Error ? err.message : t('states.error')); });
    return () => { active = false; };
  }, [t]);

  /* ── Save profile (upsert to user_profiles) ── */
  const handleSave = useCallback(async () => {
    if (!userId) return;
    setSaveState('saving');
    try {
      await upsertMyProfile(userId, {
        full_name: fullName || null,
        phone: phone || null,
        bio: bio || null,
        region: region || null,
        city: city || null,
        date_of_birth: dob || null,
        disability_category: disabilityCategory || null,
      });
      // Keep auth metadata name in sync so greetings stay consistent.
      if (fullName) {
        await import('@/lib/supabase').then(({ supabase }) =>
          supabase.auth.updateUser({ data: { full_name: fullName } }),
        );
      }
      setSaveState('saved');
      toast.success(t('profile.saved'));
      setTimeout(() => setSaveState('idle'), 3000);
    } catch {
      setSaveState('error');
      toast.error(t('profile.saveError'));
      setTimeout(() => setSaveState('idle'), 5000);
    }
  }, [userId, fullName, phone, bio, region, city, dob, disabilityCategory, t]);

  /* ── Avatar upload ── */
  const handleAvatarSelect = useCallback(async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow re-selecting the same file
    if (!file || !userId) return;
    if (!AVATAR_ACCEPTED_TYPES.includes(file.type)) {
      toast.error(t('profile.avatarTypeError'));
      return;
    }
    if (file.size > AVATAR_MAX_BYTES) {
      toast.error(t('profile.avatarSizeError'));
      return;
    }
    setAvatarUploading(true);
    try {
      const { publicUrl } = await uploadAvatar(userId, file);
      setAvatarUrl(publicUrl);
      toast.success(t('profile.avatarUploaded'));
    } catch {
      toast.error(t('profile.avatarError'));
    } finally {
      setAvatarUploading(false);
    }
  }, [userId, t]);

  /* ── Password change ── */
  const handlePasswordChange = useCallback(async () => {
    setPwError(null);
    if (newPw.length < 8) {
      setPwError(t('profile.security.pwTooShort'));
      return;
    }
    if (newPw !== confirmPw) {
      setPwError(t('profile.security.pwMismatch'));
      return;
    }
    setPwState('saving');
    try {
      await updatePassword(newPw);
      toast.success(t('profile.security.pwUpdated'));
      setCurrentPw(''); setNewPw(''); setConfirmPw('');
    } catch {
      toast.error(t('profile.security.pwError'));
    } finally {
      setPwState('idle');
    }
  }, [newPw, confirmPw, t]);

  /* ── Account deletion ── */
  const confirmWord = t(DELETE_CONFIRM_WORD_KEY);
  const handleDeleteAccount = useCallback(async () => {
    if (!userId || deleteConfirm.trim().toUpperCase() !== confirmWord.toUpperCase()) return;
    setDeleting(true);
    try {
      await requestAccountDeletion({ userId });
      toast.success(t('profile.security.deleteRequested'));
      setDeleteOpen(false);
      setDeleteConfirm('');
    } catch {
      toast.error(t('profile.security.deleteError'));
    } finally {
      setDeleting(false);
    }
  }, [userId, deleteConfirm, confirmWord, t]);

  /* ── Tab content ── */
  const personalTab: ReactNode = (
    <Card>
      <CardContent className="pt-6 space-y-6">
        {/* Avatar */}
        <div className="flex items-center gap-4">
          {avatarUrl ? (
            <img src={avatarUrl} alt="" className="w-20 h-20 rounded-full object-cover" />
          ) : (
            <div className="w-20 h-20 rounded-full bg-[#0050b3]/10 flex items-center justify-center text-[#0050b3] text-2xl font-bold" aria-hidden="true">
              {fullName ? fullName.charAt(0).toUpperCase() : 'U'}
            </div>
          )}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept={AVATAR_ACCEPTED_TYPES.join(',')}
              onChange={handleAvatarSelect}
              className="sr-only"
              aria-label={t('profile.uploadAvatar')}
            />
            <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} isLoading={avatarUploading} disabled={avatarUploading}>
              {!avatarUploading && <Camera className="h-4 w-4" aria-hidden="true" />}
              {t('profile.uploadAvatar')}
            </Button>
            <p className="text-xs text-gray-400 mt-1">{t('profile.avatarHelp')}</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label={t('profile.fullName')} value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder={t('profile.fullNamePlaceholder')} />
          <Input label={t('profile.email')} value={user?.email ?? ''} disabled />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label={t('profile.dob')} type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
          <Input label={t('profile.city')} value={city} onChange={(e) => setCity(e.target.value)} placeholder={t('profile.cityPlaceholder')} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label={t('profile.phone')} type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+998 XX XXX XX XX" />
          <Select label={t('profile.region')} value={region} onChange={(e) => setRegion(e.target.value)}
            options={[{ value: '', label: t('profile.regionPlaceholder') }, ...UZ_REGION_KEYS.map((k) => ({ value: k, label: t(`regions.${k}`) }))]} />
        </div>
        <Textarea label={t('profile.bio')} value={bio} onChange={(e) => setBio(e.target.value)} rows={4} placeholder={t('profile.bioPlaceholder')} helperText={`${bio.length}/500`} maxLength={500} />
      </CardContent>
    </Card>
  );

  const disabilityTab: ReactNode = (
    <Card>
      <CardContent className="pt-6 space-y-6">
        <fieldset>
          <legend className="text-sm font-medium text-gray-700 mb-3">{t('profile.disability.category')}</legend>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t('profile.disability.category')}>
            {DISABILITY_CATEGORY_KEYS.map((key) => {
              const selected = disabilityCategory === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setDisabilityCategory(selected ? '' : key)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] ${selected ? 'bg-[#0050b3] text-white border-[#0050b3]' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'}`}
                >
                  {t(`profile.disability.categories.${key}`)}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-gray-400 mt-2">{t('profile.disability.note')}</p>
        </fieldset>
      </CardContent>
    </Card>
  );

  const careerTab: ReactNode = (
    <Card>
      <CardContent className="pt-6">
        <div className="text-center py-12 text-gray-400">
          <Briefcase className="h-12 w-12 mx-auto mb-3 opacity-30" aria-hidden="true" />
          <p className="text-lg font-medium">{t('profile.career.emptyTitle')}</p>
          <p className="text-sm mt-1">{t('profile.career.emptyDesc')}</p>
          <Link to="/dashboard/employment" className="inline-flex items-center gap-1 mt-4 text-sm font-medium text-[#0050b3] underline underline-offset-2 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] rounded">
            {t('profile.career.openModule')} <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );

  const achievementsTab: ReactNode = (
    <Card>
      <CardContent className="pt-6">
        <div className="text-center py-12 text-gray-400">
          <Award className="h-12 w-12 mx-auto mb-3 opacity-30" aria-hidden="true" />
          <p className="text-lg font-medium">{t('profile.achievements.emptyTitle')}</p>
          <p className="text-sm mt-1">{t('profile.achievements.emptyDesc')}</p>
          <Link to="/dashboard/education" className="inline-flex items-center gap-1 mt-4 text-sm font-medium text-[#0050b3] underline underline-offset-2 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] rounded">
            {t('profile.achievements.viewCourses')} <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );

  const securityTab: ReactNode = (
    <div className="space-y-4">
      <Card>
        <CardContent className="pt-6 space-y-4">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2"><Key className="h-5 w-5" aria-hidden="true" /> {t('profile.security.changePassword')}</h3>
          <p className="text-xs text-gray-500">{t('profile.security.sessionNote')}</p>
          <Input label={t('profile.security.currentPassword')} type="password" autoComplete="current-password" value={currentPw} onChange={(e) => setCurrentPw(e.target.value)} placeholder="••••••••" />
          <Input label={t('profile.security.newPassword')} type="password" autoComplete="new-password" value={newPw} onChange={(e) => setNewPw(e.target.value)} placeholder={t('profile.security.minChars')} />
          <Input label={t('profile.security.confirmPassword')} type="password" autoComplete="new-password" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} placeholder={t('profile.security.repeat')} error={pwError ?? undefined} />
          <Button size="sm" onClick={handlePasswordChange} isLoading={pwState === 'saving'} disabled={pwState === 'saving' || !newPw || !confirmPw}>
            {t('profile.security.updatePassword')}
          </Button>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="pt-6 space-y-4">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2"><Smartphone className="h-5 w-5" aria-hidden="true" /> {t('profile.security.activeSessions')}</h3>
          <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-800">{t('profile.security.currentDevice')}</p>
              <p className="text-xs text-green-600">{t('profile.security.thisBrowser')}</p>
            </div>
            <Badge variant="success">{t('profile.security.active')}</Badge>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="pt-6 space-y-4">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2"><Download className="h-5 w-5" aria-hidden="true" /> {t('profile.security.dataManagement')}</h3>
          <Link to="/dashboard/data-portability" className="inline-flex items-center gap-2 text-sm font-medium text-[#0050b3] underline underline-offset-2 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] rounded">
            <Download className="h-4 w-4" aria-hidden="true" /> {t('profile.security.exportData')}
          </Link>
          <div className="border-t pt-4">
            <Button variant="outline" size="sm" className="text-red-600 border-red-200 hover:bg-red-50" onClick={() => setDeleteOpen(true)}>
              <Trash2 className="h-4 w-4" aria-hidden="true" /> {t('profile.security.deleteAccount')}
            </Button>
            <p className="text-xs text-gray-400 mt-1">{t('profile.security.deleteNote', { days: DELETION_COOLING_OFF_DAYS })}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const connectionsTab: ReactNode = (
    <Card>
      <CardContent className="pt-6 space-y-4">
        <h3 className="font-semibold text-gray-900 flex items-center gap-2"><Globe className="h-5 w-5" aria-hidden="true" /> {t('profile.connections.title')}</h3>
        {connError ? (
          <p className="text-sm text-[#b00020]" role="alert">{t('states.error')}</p>
        ) : connections === null ? (
          <p className="text-sm text-gray-500" aria-live="polite">{t('states.loading')}</p>
        ) : connections.length === 0 ? (
          <p className="text-sm text-gray-500">{t('profile.connections.empty')}</p>
        ) : (
          <ul className="space-y-3">
            {connections.map((c) => (
              <li key={c.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <span className="text-sm font-medium capitalize">{c.display_name ?? c.provider}</span>
                  {c.display_name && <span className="text-xs text-gray-400 block capitalize">{c.provider}</span>}
                </div>
                <Badge variant={c.status === 'active' || c.status === 'linked' ? 'success' : 'warning'}>
                  {c.status === 'active' || c.status === 'linked' ? t('profile.connections.connected') : t('profile.connections.pending')}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );

  const tabItems = [
    { id: 'personal', label: t('profile.tabs.personal'), icon: <User className="h-4 w-4" aria-hidden="true" />, content: personalTab },
    { id: 'disability', label: t('profile.tabs.disability'), icon: <Heart className="h-4 w-4" aria-hidden="true" />, content: disabilityTab },
    { id: 'career', label: t('profile.tabs.career'), icon: <Briefcase className="h-4 w-4" aria-hidden="true" />, content: careerTab },
    { id: 'achievements', label: t('profile.tabs.achievements'), icon: <Award className="h-4 w-4" aria-hidden="true" />, content: achievementsTab },
    { id: 'security', label: t('profile.tabs.security'), icon: <Shield className="h-4 w-4" aria-hidden="true" />, content: securityTab },
    { id: 'connections', label: t('profile.tabs.connections'), icon: <Link2 className="h-4 w-4" aria-hidden="true" />, content: connectionsTab },
  ];

  if (loading) {
    return (
      <div className="space-y-6 max-w-4xl">
        <div className="flex items-center gap-3" aria-live="polite">
          <Loader2 className="h-6 w-6 animate-spin text-[#0050b3]" aria-hidden="true" />
          <span className="text-gray-500">{t('states.loading')}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <User className="h-7 w-7 text-[#0050b3]" aria-hidden="true" />
            {t('profile.title')}
          </h1>
          <p className="text-gray-500 mt-1">{t('profile.subtitleManage')}</p>
        </div>
        <Button onClick={handleSave} isLoading={saveState === 'saving'} disabled={saveState === 'saving'}>
          {saveState === 'saved' ? (
            <><CheckCircle className="h-4 w-4" aria-hidden="true" /> {t('profile.savedLabel')}</>
          ) : saveState === 'error' ? (
            <><AlertTriangle className="h-4 w-4" aria-hidden="true" /> {t('profile.errorLabel')}</>
          ) : (
            <><Save className="h-4 w-4" aria-hidden="true" /> {t('profile.save')}</>
          )}
        </Button>
      </div>

      {loadError && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-3" role="alert">
          <span className="text-sm text-red-700">{loadError}</span>
          <Button variant="outline" size="sm" onClick={() => void loadProfile()}>{t('states.retry')}</Button>
        </div>
      )}

      {/* Tabs */}
      <Tabs items={tabItems} ariaLabel={t('profile.sectionsLabel')} defaultTab="personal" />

      {/* Account deletion dialog */}
      <Dialog
        isOpen={deleteOpen}
        onClose={() => { setDeleteOpen(false); setDeleteConfirm(''); }}
        title={t('profile.security.deleteAccount')}
        description={t('profile.security.deleteDialogDesc', { days: DELETION_COOLING_OFF_DAYS, word: confirmWord })}
        size="md"
      >
        <div className="space-y-4">
          <Input
            label={t('profile.security.deleteConfirmLabel', { word: confirmWord })}
            value={deleteConfirm}
            onChange={(e) => setDeleteConfirm(e.target.value)}
            placeholder={confirmWord}
            autoComplete="off"
          />
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => { setDeleteOpen(false); setDeleteConfirm(''); }}>
              {t('profile.security.cancel')}
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteAccount}
              isLoading={deleting}
              disabled={deleting || deleteConfirm.trim().toUpperCase() !== confirmWord.toUpperCase()}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" /> {t('profile.security.confirmDelete')}
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
