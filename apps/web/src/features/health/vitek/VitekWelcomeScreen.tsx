import {
  FileText, CheckCircle, XCircle, AlertTriangle,
  Clock, ArrowLeft, Shield, Sparkles,
} from 'lucide-react';

interface VitekWelcomeScreenProps {
  onStart: () => void;
  onBack: () => void;
}

/**
 * VITEK Welcome Screen — explains what the analysis does,
 * what AI can/cannot do, mandatory disclaimer, and CTA.
 */
export function VitekWelcomeScreen({ onStart, onBack }: VitekWelcomeScreenProps) {
  return (
    <div className="hlth-welcome">
      {/* Icon */}
      <div className="hlth-welcome__icon">
        <FileText />
      </div>

      {/* Title */}
      <h1 className="hlth-welcome__title">VTEK hujjatlarini AI tahlili</h1>
      <p className="hlth-welcome__desc">
        VTEK xulosangizni yuklang — AI sizga hujjatdagi ma'lumotlarni tushuntirib beradi,
        tegishli imtiyozlarni aniqlaydi va shifokor bilan suhbatga tayyorlaydi.
      </p>

      {/* Features grid */}
      <div className="hlth-welcome__features">
        {/* What AI CAN do */}
        <div className="hlth-feature-card hlth-feature-card--can">
          <div className="hlth-feature-card__title">
            <CheckCircle style={{ color: '#059669' }} />
            AI nima qila oladi
          </div>
          <p className="hlth-feature-card__desc">
            Hujjatlarni tushuntirish, imtiyozlarni aniqlash,
            mutaxassislarni tavsiya qilish, shifokor uchun savollar tayyorlash
          </p>
        </div>

        {/* What AI CANNOT do */}
        <div className="hlth-feature-card hlth-feature-card--cant">
          <div className="hlth-feature-card__title">
            <XCircle style={{ color: '#d97706' }} />
            AI nima qila olmaydi
          </div>
          <p className="hlth-feature-card__desc">
            Tashxis qo'yish, dori dozasini belgilash,
            davolash rejasini tayinlash, shifokor o'rnini bosish
          </p>
        </div>

        <div className="hlth-feature-card hlth-feature-card--can">
          <div className="hlth-feature-card__title">
            <Shield style={{ color: '#059669' }} />
            Xavfsizlik
          </div>
          <p className="hlth-feature-card__desc">
            Ma'lumotlaringiz AES-256 bilan shifrlanadi.
            Uchinchi shaxslarga hech qachon berilmaydi.
          </p>
        </div>

        <div className="hlth-feature-card hlth-feature-card--can">
          <div className="hlth-feature-card__title">
            <Sparkles style={{ color: '#059669' }} />
            Natijalar
          </div>
          <p className="hlth-feature-card__desc">
            Shaxsiylashtirilgan tavsiyalar, shifokor bilan
            muhokama qilish uchun savollar ro'yxati
          </p>
        </div>
      </div>

      {/* Mandatory disclaimer */}
      {/* LEGAL-REVIEW-REQUIRED before production */}
      <div className="hlth-welcome__disclaimer">
        <AlertTriangle />
        <p>
          <strong>Muhim:</strong> AI tahlili tibbiy tashxis emas va shifokor maslahatini
          almashtira olmaydi. Barcha natijalar faqat yo'naltiruvchi xarakterga ega.
          Aniq tashxis va davolash uchun mutaxassis shifokorga murojaat qiling.
        </p>
      </div>

      {/* Actions */}
      <div className="hlth-welcome__actions">
        <button className="hlth-btn hlth-btn--secondary" onClick={onBack}>
          <ArrowLeft />
          Orqaga
        </button>
        <button className="hlth-btn hlth-btn--primary hlth-btn--lg" onClick={onStart} style={{ width: 'auto' }}>
          <FileText />
          Boshlash
        </button>
      </div>

      <p className="hlth-welcome__time">
        <Clock style={{ display: 'inline', width: 14, height: 14, verticalAlign: 'middle', marginRight: 4 }} />
        Taxminan 3-7 daqiqa davom etadi
      </p>
    </div>
  );
}
