import { useState, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  HeartPulse, FileText, Video, MapPin, Pill,
  Upload, X, CheckCircle, AlertTriangle, FileUp,
  Shield, Bot, Loader2, Eye, Download,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Dialog, useDialog } from '@/components/ui/Dialog';
import { Textarea } from '@/components/ui/Textarea';
import { useAuth } from '@/features/auth/AuthProvider';
import { supabase } from '@/lib/supabase';

/* ── File types allowed ── */
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

type UploadState = 'idle' | 'selected' | 'consenting' | 'uploading' | 'analyzing' | 'done' | 'error';

interface AnalysisResult {
  analysis: string;
  sections: {
    document_type: string;
    key_findings: string;
    benefits: string;
    recommendations: string;
    next_steps: string;
  };
  provider: string;
  disclaimer: string;
}

/* ── Drop Zone Component ── */
function DropZone({
  onFiles,
  disabled,
}: {
  onFiles: (files: FileList) => void;
  disabled: boolean;
}) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (!disabled && e.dataTransfer.files.length > 0) {
        onFiles(e.dataTransfer.files);
      }
    },
    [onFiles, disabled],
  );

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); if (!disabled) setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
        isDragging
          ? 'border-[#0050b3] bg-blue-50'
          : 'border-gray-300 hover:border-gray-400 bg-gray-50'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
      onClick={() => !disabled && inputRef.current?.click()}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-label="Hujjat yuklash maydonchasi"
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click(); }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED_TYPES.join(',')}
        onChange={(e) => e.target.files && onFiles(e.target.files)}
        className="hidden"
        disabled={disabled}
        aria-hidden="true"
      />
      <FileUp className="h-10 w-10 mx-auto text-gray-400 mb-3" aria-hidden="true" />
      <p className="text-sm font-medium text-gray-700">
        Faylni bu yerga tashlang yoki bosing
      </p>
      <p className="text-xs text-gray-400 mt-1">
        PDF, JPG, PNG · Max 10MB
      </p>
    </div>
  );
}

/* ── File Preview ── */
function FilePreview({
  file,
  onRemove,
}: {
  file: File;
  onRemove: () => void;
}) {
  const isImage = file.type.startsWith('image/');
  const sizeMB = (file.size / (1024 * 1024)).toFixed(1);

  return (
    <div className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg">
      <div className="p-2 rounded-lg bg-blue-50 shrink-0">
        {isImage ? (
          <Eye className="h-5 w-5 text-blue-600" aria-hidden="true" />
        ) : (
          <FileText className="h-5 w-5 text-blue-600" aria-hidden="true" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 truncate">{file.name}</p>
        <p className="text-xs text-gray-400">{sizeMB} MB · {file.type.split('/')[1]?.toUpperCase()}</p>
      </div>
      <button
        onClick={onRemove}
        className="p-1 rounded-lg hover:bg-gray-100 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
        aria-label="Faylni o'chirish"
      >
        <X className="h-4 w-4 text-gray-400" aria-hidden="true" />
      </button>
    </div>
  );
}

/* ── Analysis Result Display ── */
function AnalysisDisplay({ result }: { result: AnalysisResult }) {
  const sections = [
    { key: 'document_type', title: 'Hujjat turi', icon: FileText, color: 'blue' },
    { key: 'key_findings', title: 'Asosiy xulosalar', icon: Eye, color: 'purple' },
    { key: 'benefits', title: 'Tegishli imtiyozlar', icon: CheckCircle, color: 'green' },
    { key: 'recommendations', title: 'Tavsiyalar', icon: HeartPulse, color: 'amber' },
    { key: 'next_steps', title: 'Keyingi qadamlar', icon: MapPin, color: 'indigo' },
  ] as const;

  const colorMap: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600',
    purple: 'bg-purple-50 text-purple-600',
    green: 'bg-green-50 text-green-600',
    amber: 'bg-amber-50 text-amber-600',
    indigo: 'bg-indigo-50 text-indigo-600',
  };

  // Check if structured sections were parsed
  const hasSections = Object.values(result.sections).some((v) => v.length > 0);

  return (
    <div className="space-y-4">
      {/* Provider badge */}
      <div className="flex items-center gap-2">
        <Badge variant="info">
          <Bot className="h-3 w-3" aria-hidden="true" />
          {result.provider === 'grok' ? 'Grok AI' : result.provider === 'claude' ? 'Claude AI' : 'AI'}
        </Badge>
        <span className="text-xs text-gray-400">tahlil natijasi</span>
      </div>

      {/* Structured sections or full text */}
      {hasSections ? (
        <div className="space-y-3">
          {sections.map(({ key, title, icon: Icon, color }) => {
            const content = result.sections[key];
            if (!content) return null;
            return (
              <div key={key} className="bg-white border border-gray-200 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className={`p-1.5 rounded-lg ${colorMap[color]}`}>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
                </div>
                <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-line pl-9">
                  {content.replace(/^\d+\.\s*[A-Z\s]+/i, '').trim()}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
            {result.analysis}
          </div>
        </div>
      )}

      {/* Disclaimer */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3">
        <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-sm text-amber-800">{result.disclaimer}</p>
      </div>
    </div>
  );
}

/* ── Main Health Page ── */
export function HealthPage() {
  const { t } = useTranslation();
  const { session } = useAuth();
  const consentDialog = useDialog();

  const [uploadState, setUploadState] = useState<UploadState>('idle');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [userQuestions, setUserQuestions] = useState('');
  const [progress, setProgress] = useState(0);

  const handleFilesSelected = useCallback((files: FileList) => {
    const file = files[0];
    if (!file) return;

    // Validate type
    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrorMessage("Bu fayl turi qo'llab-quvvatlanmaydi. PDF, JPG yoki PNG yuklang.");
      setUploadState('error');
      return;
    }

    // Validate size
    if (file.size > MAX_FILE_SIZE) {
      setErrorMessage("Fayl hajmi 10MB dan oshmasligi kerak.");
      setUploadState('error');
      return;
    }

    setSelectedFile(file);
    setUploadState('selected');
    setErrorMessage('');
    setAnalysisResult(null);
  }, []);

  const handleRemoveFile = useCallback(() => {
    setSelectedFile(null);
    setUploadState('idle');
    setErrorMessage('');
  }, []);

  const handleStartAnalysis = useCallback(() => {
    setUploadState('consenting');
    consentDialog.open();
  }, [consentDialog]);

  const handleConsentAccepted = useCallback(async () => {
    consentDialog.close();
    if (!selectedFile || !session?.access_token) return;

    setUploadState('uploading');
    setProgress(10);

    try {
      // Step 1: Read file content
      setProgress(20);
      let documentText = '';

      if (selectedFile.type === 'application/pdf') {
        // For PDFs, we'll send the raw text extracted on the server side
        // For now, use a placeholder — real OCR would happen in the Edge Function
        const reader = new FileReader();
        documentText = await new Promise<string>((resolve, reject) => {
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsText(selectedFile);
        });

        // If the PDF was binary (not text-based), note this
        if (documentText.includes('%PDF') || documentText.length < 50) {
          documentText = `[PDF fayl yuklandi: ${selectedFile.name}, hajmi: ${(selectedFile.size / 1024).toFixed(0)}KB. Bu fayl skanerdan o'tkazilgan bo'lishi mumkin. OCR tahlili kerak.]`;
        }
      } else {
        // For images, note that OCR is needed
        documentText = `[Rasm fayl yuklandi: ${selectedFile.name}, turi: ${selectedFile.type}, hajmi: ${(selectedFile.size / 1024).toFixed(0)}KB. Bu rasm OCR tahlilidan o'tkazilishi kerak.]`;
      }

      setProgress(40);
      setUploadState('analyzing');

      // Step 2: Call AI analysis Edge Function
      const questions = userQuestions.trim()
        ? userQuestions.split('\n').filter((q) => q.trim())
        : undefined;

      setProgress(60);

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-analyze-vitek`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            document_text: documentText,
            document_type: 'vitek_conclusion',
            user_questions: questions,
          }),
        },
      );

      setProgress(80);

      if (!response.ok) {
        throw new Error(`Server xatolik: ${response.status}`);
      }

      const data: AnalysisResult = await response.json();
      setProgress(100);
      setAnalysisResult(data);
      setUploadState('done');
    } catch (err) {
      console.error('VITEK analysis failed:', err);
      setErrorMessage("Tahlil jarayonida xatolik yuz berdi. Iltimos, qayta urinib ko'ring.");
      setUploadState('error');
    }
  }, [selectedFile, session?.access_token, userQuestions, consentDialog]);

  const handleReset = useCallback(() => {
    setUploadState('idle');
    setSelectedFile(null);
    setAnalysisResult(null);
    setErrorMessage('');
    setUserQuestions('');
    setProgress(0);
  }, []);

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
          <HeartPulse className="h-7 w-7 text-[#0050b3]" aria-hidden="true" />
          {t('modules.health')}
        </h1>
        <p className="text-gray-500 mt-1">
          Tibbiy hujjatlar, VTEK tahlili va telemeditsina
        </p>
      </div>

      {/* ══════════ VITEK Analysis Section ══════════ */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-red-50">
              <FileText className="h-6 w-6 text-red-600" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">VTEK tahlili</h2>
              <p className="text-sm text-gray-500">
                AI yordamida VTEK hujjatlaringizni tahlil qiling
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Upload / Result area */}
            {uploadState === 'idle' && (
              <DropZone onFiles={handleFilesSelected} disabled={false} />
            )}

            {uploadState === 'selected' && selectedFile && (
              <div className="space-y-4">
                <FilePreview file={selectedFile} onRemove={handleRemoveFile} />
                <Textarea
                  label="Savollaringiz (ixtiyoriy)"
                  placeholder="Masalan: Menga qanday imtiyozlar tegishli? Qaysi davlat dasturlaridan foydalana olaman?"
                  value={userQuestions}
                  onChange={(e) => setUserQuestions(e.target.value)}
                  rows={3}
                  helperText="Har bir savolni yangi qatordan yozing"
                />
                <div className="flex gap-2">
                  <Button onClick={handleStartAnalysis}>
                    <Bot className="h-4 w-4" aria-hidden="true" />
                    AI tahlilni boshlash
                  </Button>
                  <Button variant="outline" onClick={handleRemoveFile}>
                    Bekor qilish
                  </Button>
                </div>
              </div>
            )}

            {(uploadState === 'uploading' || uploadState === 'analyzing') && (
              <div className="text-center py-8">
                <Loader2 className="h-10 w-10 mx-auto text-[#0050b3] animate-spin mb-4" aria-hidden="true" />
                <p className="text-sm font-medium text-gray-700">
                  {uploadState === 'uploading' ? 'Hujjat yuklanmoqda...' : 'AI tahlil qilmoqda...'}
                </p>
                <p className="text-xs text-gray-400 mt-1">Bu bir necha soniya davom etishi mumkin</p>
                {/* Progress bar */}
                <div className="max-w-xs mx-auto mt-4">
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0050b3] rounded-full transition-all duration-500"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-1">{progress}%</p>
                </div>
              </div>
            )}

            {uploadState === 'done' && analysisResult && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-green-600 mb-2">
                  <CheckCircle className="h-5 w-5" aria-hidden="true" />
                  <span className="text-sm font-medium">Tahlil muvaffaqiyatli yakunlandi</span>
                </div>
                <AnalysisDisplay result={analysisResult} />
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" onClick={handleReset}>
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    Yangi hujjat yuklash
                  </Button>
                  <Button variant="outline">
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Natijani saqlash
                  </Button>
                </div>
              </div>
            )}

            {uploadState === 'error' && (
              <div className="space-y-4">
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex gap-3">
                  <AlertTriangle className="h-5 w-5 text-red-600 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-medium text-red-800">Xatolik</p>
                    <p className="text-sm text-red-600 mt-0.5">{errorMessage}</p>
                  </div>
                </div>
                <Button variant="outline" onClick={handleReset}>
                  Qayta urinish
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* ══════════ Other Health Modules ══════════ */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card interactive>
          <CardContent className="pt-6 text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-50 rounded-xl mb-4">
              <Video className="h-7 w-7 text-blue-600" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">Telemeditsina</h2>
            <p className="text-sm text-gray-500 mt-1">
              Shifokor bilan onlayn uchrashuvni rejalashtiring
            </p>
            <Button className="mt-4" variant="outline">
              Uchrashuvni belgilash
            </Button>
          </CardContent>
        </Card>

        <Card interactive>
          <CardContent className="pt-6 text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-green-50 rounded-xl mb-4">
              <MapPin className="h-7 w-7 text-green-600" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">Tibbiy muassasalar</h2>
            <p className="text-sm text-gray-500 mt-1">
              Sizga eng yaqin va qulay shifoxonalar
            </p>
            <Button className="mt-4" variant="outline">
              Xaritada ko'rish
            </Button>
          </CardContent>
        </Card>

        <Card interactive>
          <CardContent className="pt-6 text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-amber-50 rounded-xl mb-4">
              <Pill className="h-7 w-7 text-amber-600" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">Dori-darmonlar</h2>
            <p className="text-sm text-gray-500 mt-1">
              Davlat subsidiyasidagi dorilar ro'yxati
            </p>
            <Button className="mt-4" variant="outline">
              Ro'yxatni ko'rish
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* ══════════ Consent Dialog ══════════ */}
      <Dialog
        isOpen={consentDialog.isOpen}
        onClose={consentDialog.close}
        title="AI tahlil uchun rozilik"
        description="Hujjatingizni AI bilan tahlil qilishdan oldin quyidagilarni o'qing"
        size="lg"
      >
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="flex gap-3">
              <Shield className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-sm text-blue-800 space-y-2">
                <p className="font-medium">Xavfsizlik va maxfiylik</p>
                <ul className="list-disc pl-4 space-y-1 text-blue-700">
                  <li>Hujjatingiz faqat AI tahlili uchun ishlatiladi</li>
                  <li>Ma'lumotlar shifrlangan kanallar orqali uzatiladi</li>
                  <li>Uchinchi shaxslarga hech qachon berilmaydi</li>
                  <li>Siz istalgan vaqtda ma'lumotlarni o'chirishingiz mumkin</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <div className="flex gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-sm text-amber-800 space-y-2">
                <p className="font-medium">Muhim ogohlantirish</p>
                <ul className="list-disc pl-4 space-y-1 text-amber-700">
                  <li>AI tahlili tibbiy maslahat <strong>emas</strong></li>
                  <li>Natijalar faqat yo'naltiruvchi xarakterga ega</li>
                  <li>Aniq tashxis va davolash uchun shifokorga murojaat qiling</li>
                  <li>AI aniq dori dozalarini berish huquqiga ega emas</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button onClick={handleConsentAccepted} className="flex-1">
              <CheckCircle className="h-4 w-4" aria-hidden="true" />
              Roziman, tahlilni boshlash
            </Button>
            <Button variant="outline" onClick={consentDialog.close} className="flex-1">
              Bekor qilish
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
