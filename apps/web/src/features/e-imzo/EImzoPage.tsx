import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Fingerprint, FileSignature, Shield, CheckCircle2, Clock, AlertTriangle,
  FileText, Download, Upload, QrCode, Eye, Lock, UserCheck, Users,
  Briefcase, Heart, GraduationCap, Scale, ChevronRight, Plus,
  Search, Filter, Calendar, ExternalLink, Stamp, Key, ArrowRight,
  Loader2, RefreshCw, HardDrive, ShieldCheck,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

/* ── Certificate Types ── */
const MOCK_CERTIFICATES = [
  { id: 'c1', type: 'cloud', name: "Bulutli E-Imzo", issuer: "E-Gov DSHI", validFrom: '2026-01-15', validUntil: '2027-01-15', fingerprint: 'AB:CD:12:34:...', isActive: true },
];

/* ── Document Types ── */
const DOCUMENT_TYPES = [
  { key: 'gov', label: 'Davlat hujjatlari', icon: '🏛️', desc: "Ariza, guvohnoma, huquqiy hujjatlar", count: 3 },
  { key: 'contracts', label: 'Shartnomalar', icon: '📄', desc: 'Mehnat, xizmat, ijara shartnomalari', count: 5 },
  { key: 'medical', label: 'Tibbiy rozilik', icon: '🏥', desc: 'Tibbiy protsedura va dori rozinamalari', count: 2 },
  { key: 'education', label: "Ta'lim hujjatlari", icon: '🎓', desc: "Sertifikat va diplom tasdiqlash", count: 1 },
  { key: 'business', label: 'Biznes hujjatlari', icon: '💼', desc: "Korxona shartnoma va kelishuvlari", count: 4 },
  { key: 'personal', label: 'Shaxsiy hujjatlar', icon: '📋', desc: "Ishonchnoma, vasiyatnoma, ruxsatnoma", count: 0 },
];

/* ── Mock Documents ── */
const MOCK_DOCUMENTS = [
  { id: 'd1', title: "Mehnat shartnomasi — IMKON LLC", type: 'contracts', status: 'fully_signed' as const, signatories: ['Siz', 'IMKON LLC'], signedAt: '2026-04-10', hash: 'SHA256:a1b2c3d4...', qrCode: true },
  { id: 'd2', title: "Tibbiy protsedura rozinomasi", type: 'medical', status: 'pending_signatures' as const, signatories: ['Siz', 'Dr. Karimov'], signedAt: undefined, hash: undefined, qrCode: false },
  { id: 'd3', title: "Nogironlik guvohnomasini yangilash", type: 'gov', status: 'fully_signed' as const, signatories: ['Siz', 'VITEK'], signedAt: '2026-03-22', hash: 'SHA256:e5f6g7h8...', qrCode: true },
  { id: 'd4', title: "Ijara shartnomasi #128", type: 'contracts', status: 'fully_signed' as const, signatories: ['Siz', 'Landlord LLC', 'Garant'], signedAt: '2026-02-15', hash: 'SHA256:i9j0k1l2...', qrCode: true },
  { id: 'd5', title: "IMKON Academy sertifikati", type: 'education', status: 'fully_signed' as const, signatories: ['IMKON Academy'], signedAt: '2026-04-01', hash: 'SHA256:m3n4o5p6...', qrCode: true },
];

/* ── Certificate Management ── */
function CertificateManagement() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600">
            <Key className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>E-Imzo sertifikatlar</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Raqamli imzo sertifikatlaringiz</p>
          </div>
          <Button variant="outline" className="ml-auto"><Plus className="h-4 w-4" /> Qo'shish</Button>
        </div>
      </CardHeader>
      <CardContent>
        {MOCK_CERTIFICATES.length > 0 ? (
          <div className="space-y-3">
            {MOCK_CERTIFICATES.map(cert => (
              <div key={cert.id} className="p-4 rounded-xl border" style={{ borderColor: cert.isActive ? '#10b981' : 'var(--theme-border)', background: 'var(--theme-surface)' }}>
                <div className="flex items-center gap-3 mb-3">
                  <div className={cn('w-10 h-10 rounded-full flex items-center justify-center', cert.type === 'cloud' ? 'bg-blue-100' : 'bg-purple-100')}>
                    {cert.type === 'cloud' ? <HardDrive className="h-5 w-5 text-blue-600" /> : <Key className="h-5 w-5 text-purple-600" />}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{cert.name}</div>
                    <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{cert.issuer}</div>
                  </div>
                  <Badge variant={cert.isActive ? 'success' : 'error'} size="sm">
                    {cert.isActive ? 'Faol' : "Muddati o'tgan"}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2 rounded-lg" style={{ background: 'var(--theme-surface-2)' }}>
                    <div style={{ color: 'var(--theme-text-muted)' }}>Amal qiladi</div>
                    <div style={{ color: 'var(--theme-text)' }}>{cert.validFrom} — {cert.validUntil}</div>
                  </div>
                  <div className="p-2 rounded-lg" style={{ background: 'var(--theme-surface-2)' }}>
                    <div style={{ color: 'var(--theme-text-muted)' }}>Barmoq izi</div>
                    <div className="font-mono" style={{ color: 'var(--theme-text)' }}>{cert.fingerprint}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Key className="h-10 w-10 text-gray-200 mx-auto mb-2" />
            <p className="text-sm" style={{ color: 'var(--theme-text-muted)' }}>E-Imzo sertifikati topilmadi.</p>
            <Button className="mt-3"><Plus className="h-4 w-4" /> Sertifikat qo'shish</Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ── Signing Flow ── */
function SigningFlow() {
  const [step, setStep] = useState(0);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-50"><FileSignature className="h-5 w-5 text-emerald-600" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Hujjat imzolash</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>E-Imzo bilan rasmiy hujjat imzolang</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Step Progress */}
        <div className="flex items-center gap-1 mb-6">
          {['Hujjat', 'Sertifikat', 'Imzolash', 'Tasdiqlash'].map((label, i) => (
            <div key={i} className="flex items-center gap-1 flex-1">
              <div className={cn('w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold', i <= step ? 'bg-emerald-500 text-white' : 'bg-gray-100 text-gray-400')}>
                {i < step ? '✓' : i + 1}
              </div>
              <span className="text-xs hidden sm:block" style={{ color: i <= step ? 'var(--theme-text)' : 'var(--theme-text-muted)' }}>{label}</span>
              {i < 3 && <div className={cn('flex-1 h-0.5 mx-1', i < step ? 'bg-emerald-500' : 'bg-gray-200')} />}
            </div>
          ))}
        </div>

        {step === 0 && (
          <div className="space-y-3">
            <div className="p-6 border-2 border-dashed rounded-xl text-center" style={{ borderColor: 'var(--theme-border)' }}>
              <Upload className="h-8 w-8 mx-auto mb-2 text-gray-300" />
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Hujjatni yuklang yoki tanlang</p>
              <p className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>PDF, DOCX, XML • Maks 25 MB</p>
              <Button variant="outline" className="mt-3"><Upload className="h-4 w-4" /> Fayl tanlash</Button>
            </div>
            <Button onClick={() => setStep(1)} className="w-full">Keyingi <ChevronRight className="h-4 w-4" /></Button>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-3">
            <h3 className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>Sertifikatni tanlang</h3>
            {MOCK_CERTIFICATES.map(cert => (
              <button key={cert.id} className="w-full p-3 rounded-xl border text-left ring-2 ring-emerald-400" style={{ background: 'var(--theme-surface)' }}>
                <div className="flex items-center gap-3">
                  <HardDrive className="h-5 w-5 text-blue-500" />
                  <div>
                    <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{cert.name}</div>
                    <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{cert.issuer} • {cert.validUntil} gacha</div>
                  </div>
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 ml-auto" />
                </div>
              </button>
            ))}
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(0)}>Orqaga</Button>
              <Button onClick={() => setStep(2)} className="flex-1">Imzolash <FileSignature className="h-4 w-4" /></Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center bg-emerald-100">
              <Loader2 className="h-8 w-8 text-emerald-600 animate-spin" />
            </div>
            <div>
              <h3 className="font-semibold" style={{ color: 'var(--theme-text)' }}>Imzolanmoqda...</h3>
              <p className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>E-Imzo bilan xesh hisoblanmoqda</p>
            </div>
            <Button onClick={() => setStep(3)}>Davom etish (demo)</Button>
          </div>
        )}

        {step === 3 && (
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto">
              <CheckCircle2 className="h-8 w-8 text-emerald-600" />
            </div>
            <h3 className="font-semibold text-lg" style={{ color: 'var(--theme-text)' }}>Muvaffaqiyatli imzolandi!</h3>
            <div className="p-3 rounded-xl mx-auto max-w-sm" style={{ background: 'var(--theme-surface-2)' }}>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div><div style={{ color: 'var(--theme-text-muted)' }}>Xesh</div><div className="font-mono" style={{ color: 'var(--theme-text)' }}>SHA256:q7r8s9...</div></div>
                <div><div style={{ color: 'var(--theme-text-muted)' }}>Vaqt</div><div style={{ color: 'var(--theme-text)' }}>{new Date().toLocaleString('uz')}</div></div>
              </div>
            </div>
            <div className="flex gap-2 justify-center">
              <Button variant="outline"><Download className="h-4 w-4" /> Yuklab olish</Button>
              <Button variant="outline"><QrCode className="h-4 w-4" /> QR kod</Button>
              <Button onClick={() => setStep(0)}>Yangi hujjat</Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ── Document Vault ── */
function DocumentVault() {
  const [filter, setFilter] = useState('all');

  const filtered = filter === 'all' ? MOCK_DOCUMENTS : MOCK_DOCUMENTS.filter(d => d.type === filter);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-indigo-50"><Lock className="h-5 w-5 text-indigo-600" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Hujjat xazinasi</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Barcha imzolangan hujjatlaringiz xavfsiz saqlanadi</p>
          </div>
          <Badge variant="info" size="sm" className="ml-auto">{MOCK_DOCUMENTS.length} hujjat</Badge>
        </div>
      </CardHeader>
      <CardContent>
        {/* Filters */}
        <div className="flex gap-1 mb-4 overflow-x-auto pb-1">
          {[{ key: 'all', label: 'Barchasi' }, ...DOCUMENT_TYPES.filter(d => d.count > 0).map(d => ({ key: d.key, label: d.label }))].map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={cn('px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors',
                filter === f.key ? 'bg-blue-500 text-white' : 'hover:bg-gray-100'
              )}
              style={filter !== f.key ? { color: 'var(--theme-text-secondary)', background: 'var(--theme-surface-2)' } : undefined}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Documents */}
        <div className="space-y-2">
          {filtered.map(doc => (
            <div key={doc.id} className="flex items-center gap-3 p-3 rounded-xl border transition-colors hover:shadow-sm" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
              <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center',
                doc.status === 'fully_signed' ? 'bg-emerald-100' : 'bg-amber-100'
              )}>
                {doc.status === 'fully_signed' ? <CheckCircle2 className="h-5 w-5 text-emerald-600" /> : <Clock className="h-5 w-5 text-amber-600" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm truncate" style={{ color: 'var(--theme-text)' }}>{doc.title}</div>
                <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                  <Users className="h-3 w-3" /> {doc.signatories.join(', ')}
                  {doc.signedAt && <><span>•</span><span>{doc.signedAt}</span></>}
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {doc.qrCode && <Button variant="ghost" className="p-1.5"><QrCode className="h-4 w-4" /></Button>}
                <Button variant="ghost" className="p-1.5"><Download className="h-4 w-4" /></Button>
                <Button variant="ghost" className="p-1.5"><Eye className="h-4 w-4" /></Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Verification Section ── */
function PublicVerification() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-teal-50"><ShieldCheck className="h-5 w-5 text-teal-600" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Ommaviy tekshirish</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Har kim imzolangan hujjatning haqiqiyligini tekshirishga mumkin</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
            <QrCode className="h-8 w-8 text-blue-500 mb-2" />
            <h3 className="font-medium text-sm mb-1" style={{ color: 'var(--theme-text)' }}>QR kod orqali</h3>
            <p className="text-xs mb-3" style={{ color: 'var(--theme-text-muted)' }}>Hujjatdagi QR kodni skanerlang — imzolovchilar, vaqt va haqiqiyligi ko'rsatiladi</p>
            <Button variant="outline"><QrCode className="h-4 w-4" /> Demo tekshirish</Button>
          </div>
          <div className="p-4 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
            <Search className="h-8 w-8 text-emerald-500 mb-2" />
            <h3 className="font-medium text-sm mb-1" style={{ color: 'var(--theme-text)' }}>Xesh orqali</h3>
            <p className="text-xs mb-3" style={{ color: 'var(--theme-text-muted)' }}>Hujjat xeshini kiriting — tomonlar, imzo haqiqiyligi va buzilmaganligini tekshiring</p>
            <div className="flex gap-1">
              <input
                type="text"
                placeholder="SHA256:..."
                className="flex-1 px-3 py-1.5 rounded-lg border text-xs"
                style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-bg)', color: 'var(--theme-text)' }}
              />
              <Button variant="outline"><Search className="h-4 w-4" /></Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Main Page ── */
export function EImzoPage() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-3" style={{ color: 'var(--theme-text)' }}>
          <Fingerprint className="h-7 w-7 text-indigo-600" />
          E-Imzo raqamli imzo
        </h1>
        <p className="mt-1" style={{ color: 'var(--theme-text-secondary)' }}>
          O'zbekiston rasmiy raqamli imzo tizimi — huquqiy kuchga ega elektron imzo
        </p>
      </div>

      {/* Use cases */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {DOCUMENT_TYPES.map(dt => (
          <div key={dt.key} className="p-4 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">{dt.icon}</span>
              <span className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{dt.label}</span>
              {dt.count > 0 && <Badge variant="info" size="sm" className="ml-auto">{dt.count}</Badge>}
            </div>
            <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{dt.desc}</p>
          </div>
        ))}
      </div>

      {/* Certificate Management */}
      <CertificateManagement />

      {/* Signing Flow */}
      <SigningFlow />

      {/* Document Vault */}
      <DocumentVault />

      {/* Public Verification */}
      <PublicVerification />

      {/* Legal Notice */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <Scale className="h-5 w-5 text-indigo-500 shrink-0 mt-0.5" />
            <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
              <p className="font-medium mb-1" style={{ color: 'var(--theme-text)' }}>Huquqiy asos</p>
              <p>O'zbekiston Respublikasi "Elektron raqamli imzo to'g'risida"gi qonuniga muvofiq, E-Imzo bilan imzolangan hujjatlar qo'lyozma imzo bilan bir xil huquqiy kuchga ega. Barcha imzolar audit jurnalida saqlanadi.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
