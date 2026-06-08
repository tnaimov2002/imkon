/**
 * Tier 1 — manage emergency contacts (add / edit / remove), import from the
 * user's family (Oila), and record informed consent that each person agreed to
 * be contacted in an emergency. RLS-scoped to the signed-in user.
 */
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { UserPlus, Pencil, Trash2, Users, Phone, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/features/auth/AuthProvider';
import { useEmergencyContacts } from './useEmergency';
import {
  createContact, updateContact, deleteContact, fetchFamilyCandidates,
  type EmergencyContact, type NetworkContact, type NewContact,
} from './emergencyApi';

interface FormState {
  id?: string;
  name: string;
  phone: string;
  relationship: string;
  is_primary: boolean;
  notify_on_crisis: boolean;
  sms: boolean;
  in_app: boolean;
  consent: boolean;
}

const EMPTY: FormState = {
  name: '', phone: '', relationship: '', is_primary: false,
  notify_on_crisis: true, sms: true, in_app: true, consent: false,
};

function toForm(c: EmergencyContact): FormState {
  return {
    id: c.id, name: c.name, phone: c.phone, relationship: c.relationship ?? '',
    is_primary: Boolean(c.is_primary), notify_on_crisis: c.notify_on_crisis !== false,
    sms: c.notify_channels?.includes('sms') ?? true,
    in_app: c.notify_channels?.includes('in_app') ?? true,
    consent: Boolean(c.consent_to_notify),
  };
}

export function EmergencyContactsManager() {
  const { t } = useTranslation('emergency');
  const { user } = useAuth();
  const { contacts, loading, error, reload } = useEmergencyContacts(user?.id);

  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [family, setFamily] = useState<NetworkContact[]>([]);

  useEffect(() => {
    if (user?.id) void fetchFamilyCandidates(user.id).then(setFamily);
  }, [user?.id]);

  const existingPhones = useMemo(() => new Set(contacts.map((c) => c.phone.replace(/\D/g, ''))), [contacts]);
  const importable = family.filter((f) => f.phone && !existingPhones.has(f.phone.replace(/\D/g, '')));

  const openAdd = () => { setForm(EMPTY); setEditOpen(true); };
  const openEdit = (c: EmergencyContact) => { setForm(toForm(c)); setEditOpen(true); };

  const save = async () => {
    if (!user?.id) return;
    if (!form.name.trim() || form.phone.replace(/\D/g, '').length < 7) {
      toast.error(t('contacts.validation'));
      return;
    }
    setSaving(true);
    const channels = [form.sms && 'sms', form.in_app && 'in_app'].filter(Boolean) as string[];
    const payload: NewContact = {
      name: form.name, phone: form.phone, relationship: form.relationship || null,
      is_primary: form.is_primary, notify_on_crisis: form.notify_on_crisis,
      notify_channels: channels.length ? channels : ['sms'],
      consent_to_notify: form.consent,
    };
    const res = form.id
      ? await updateContact(form.id, payload)
      : await createContact(user.id, payload);
    setSaving(false);
    if (('ok' in res && res.ok) || ('data' in res && res.data)) {
      toast.success(t('contacts.saved'));
      setEditOpen(false);
      await reload();
    } else {
      toast.error(t('contacts.saveError'));
    }
  };

  const importFamily = async (f: NetworkContact) => {
    if (!user?.id) return;
    const { error: e } = await createContact(user.id, {
      name: f.name, phone: f.phone ?? '', relationship: f.relationship,
      source_network: 'family', notify_channels: ['sms', 'in_app'],
    });
    if (!e) { toast.success(t('contacts.saved')); await reload(); }
    else toast.error(t('contacts.saveError'));
  };

  const remove = async () => {
    if (!deleteId) return;
    const { ok } = await deleteContact(deleteId);
    setDeleteId(null);
    if (ok) { toast.success(t('contacts.removed')); await reload(); }
    else toast.error(t('contacts.saveError'));
  };

  return (
    <section aria-labelledby="em-contacts-title" className="em-card" style={{ background: 'white', border: '1.5px solid #f3f4f6', borderRadius: '16px', padding: '1.25rem', marginTop: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
        <div>
          <h2 id="em-contacts-title" style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--theme-text, #111827)', margin: 0 }}>{t('contacts.title')}</h2>
          <p style={{ fontSize: '0.78rem', color: '#6b7280', margin: '0.2rem 0 0' }}>{t('contacts.subtitle')}</p>
        </div>
        <Button size="sm" onClick={openAdd}><UserPlus className="h-4 w-4" aria-hidden="true" /> {t('contacts.add')}</Button>
      </div>

      {loading ? (
        <p role="status" aria-live="polite" style={{ marginTop: '0.85rem', color: '#6b7280', fontSize: '0.85rem' }}>{t('common.loading')}</p>
      ) : error ? (
        <p role="alert" style={{ marginTop: '0.85rem', color: '#991b1b', fontSize: '0.85rem' }}>{t('contacts.loadError')}</p>
      ) : contacts.length === 0 ? (
        <p style={{ marginTop: '0.85rem', color: '#6b7280', fontSize: '0.85rem' }}>{t('contacts.empty')}</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0, margin: '0.85rem 0 0', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {contacts.map((c) => (
            <li key={c.id} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.6rem 0.75rem', border: '1px solid #f3f4f6', borderRadius: '12px' }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: '0.9rem', color: '#111827' }}>
                  {c.name}
                  {c.is_primary && <span style={{ marginLeft: '0.4rem', fontSize: '0.68rem', fontWeight: 700, color: '#b00020', background: '#fff0f1', borderRadius: '6px', padding: '0.1rem 0.4rem' }}>{t('contacts.primary')}</span>}
                  {c.source_network === 'family' && <span style={{ marginLeft: '0.4rem', fontSize: '0.68rem', color: '#6b7280' }}>{t('contacts.importedBadge')}</span>}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#6b7280', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <span style={{ fontVariantNumeric: 'tabular-nums' }}>{c.phone}</span>
                  {c.relationship && <span>· {c.relationship}</span>}
                  {c.notify_on_crisis === false && <span>· {t('contacts.notifyOnCrisis')}: ✕</span>}
                </div>
              </div>
              <a href={`tel:${c.phone}`} aria-label={`${t('respond.callThem')} ${c.name}`} style={{ minWidth: '44px', minHeight: '44px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#0050b3' }}>
                <Phone className="h-5 w-5" aria-hidden="true" />
              </a>
              <button type="button" onClick={() => openEdit(c)} aria-label={`${t('contacts.edit')} ${c.name}`} style={{ minWidth: '44px', minHeight: '44px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#374151' }}>
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </button>
              <button type="button" onClick={() => setDeleteId(c.id)} aria-label={`${t('contacts.delete')} ${c.name}`} style={{ minWidth: '44px', minHeight: '44px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#b00020' }}>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Import from family */}
      {importable.length > 0 && (
        <div style={{ marginTop: '1rem', borderTop: '1px solid #f3f4f6', paddingTop: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', fontWeight: 600, color: '#374151', marginBottom: '0.5rem' }}>
            <Users className="h-4 w-4" aria-hidden="true" /> {t('contacts.importFamily')}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {importable.map((f, i) => (
              <button key={`${f.phone}-${i}`} type="button" onClick={() => void importFamily(f)} className="em-import-chip" style={{ minHeight: '44px', padding: '0.4rem 0.8rem', borderRadius: '10px', border: '1.5px dashed #cbd5e1', background: '#f8fafc', fontSize: '0.8rem', color: '#374151' }}>
                + {f.name}{f.relationship ? ` (${f.relationship})` : ''}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Add / edit dialog */}
      <Dialog isOpen={editOpen} onClose={() => setEditOpen(false)} title={form.id ? t('contacts.edit') : t('contacts.add')} size="md">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <Input label={t('contacts.name')} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label={t('contacts.phone')} type="tel" inputMode="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input label={t('contacts.relationship')} value={form.relationship} onChange={(e) => setForm({ ...form, relationship: e.target.value })} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
              <input type="checkbox" checked={form.is_primary} onChange={(e) => setForm({ ...form, is_primary: e.target.checked })} style={{ width: 18, height: 18 }} /> {t('contacts.primary')}
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
              <input type="checkbox" checked={form.notify_on_crisis} onChange={(e) => setForm({ ...form, notify_on_crisis: e.target.checked })} style={{ width: 18, height: 18 }} /> {t('contacts.notifyOnCrisis')}
            </label>
            <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#374151', marginTop: '0.2rem' }}>{t('contacts.channels')}</div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
              <input type="checkbox" checked={form.sms} onChange={(e) => setForm({ ...form, sms: e.target.checked })} style={{ width: 18, height: 18 }} /> {t('contacts.channelSms')}
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
              <input type="checkbox" checked={form.in_app} onChange={(e) => setForm({ ...form, in_app: e.target.checked })} style={{ width: 18, height: 18 }} /> {t('contacts.channelInApp')}
            </label>
            <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: '0.82rem', marginTop: '0.3rem' }}>
              <input type="checkbox" checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} style={{ width: 18, height: 18, marginTop: '0.15rem' }} />
              <span style={{ color: '#374151' }}>{t('contacts.consentLabel')}</span>
            </label>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Button onClick={save} disabled={saving} className="flex-1">
              {saving ? <Loader2 className="h-4 w-4 motion-safe:animate-spin" aria-hidden="true" /> : null}{t('contacts.save')}
            </Button>
            <Button variant="outline" onClick={() => setEditOpen(false)} className="flex-1">{t('contacts.cancel')}</Button>
          </div>
        </div>
      </Dialog>

      <Dialog isOpen={Boolean(deleteId)} onClose={() => setDeleteId(null)} title={t('contacts.delete')} description={t('contacts.deleteConfirm')} size="sm">
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button variant="destructive" onClick={remove} className="flex-1">{t('contacts.deleteConfirmYes')}</Button>
          <Button variant="outline" onClick={() => setDeleteId(null)} className="flex-1">{t('contacts.cancel')}</Button>
        </div>
      </Dialog>
    </section>
  );
}
