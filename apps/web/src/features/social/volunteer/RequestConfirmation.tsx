import { CheckCircle, Clock, Bell, ArrowLeft } from 'lucide-react';
import type { Volunteer } from '../socialApi';
import '../social.css';

interface Props {
  volunteer: Volunteer;
  requestType: string;
  onBackToHub: () => void;
}

export function RequestConfirmation({ volunteer, requestType, onBackToHub }: Props) {
  return (
    <div className="soc-confirm">
      <div className="soc-confirm__icon">
        <CheckCircle />
      </div>
      <h2 className="soc-confirm__title">So'rov yuborildi!</h2>
      <p className="soc-confirm__desc">
        <strong>{volunteer.full_name}</strong> ga so'rov yuborildi.
        Ko'ngilli 2 soat ichida javob berishi kutilmoqda.
      </p>

      {/* Status card */}
      <div className="soc-confirm__detail">
        <div className="soc-confirm__detail-row">
          <span className="soc-confirm__detail-label">Ko'ngilli</span>
          <span className="soc-confirm__detail-value">{volunteer.full_name}</span>
        </div>
        <div className="soc-confirm__detail-row">
          <span className="soc-confirm__detail-label">Kasb</span>
          <span className="soc-confirm__detail-value">{volunteer.occupation ?? 'Ko\'ngilli'}</span>
        </div>
        <div className="soc-confirm__detail-row">
          <span className="soc-confirm__detail-label">Baho</span>
          <span className="soc-confirm__detail-value">⭐ {volunteer.rating} ({volunteer.review_count} baho)</span>
        </div>
        <div className="soc-confirm__detail-row">
          <span className="soc-confirm__detail-label">Javob vaqti</span>
          <span className="soc-confirm__detail-value">~{volunteer.response_time_avg_minutes} daqiqa</span>
        </div>
        <div className="soc-confirm__detail-row">
          <span className="soc-confirm__detail-label">Holat</span>
          <span className="soc-confirm__detail-value" style={{ color: '#f59e0b' }}>
            <Clock style={{ width: 14, height: 14, display: 'inline', marginRight: 4 }} />
            Javob kutilmoqda
          </span>
        </div>
      </div>

      {/* Notification info */}
      <div style={{
        background: '#eef2ff', border: '1px solid #e0e7ff',
        borderRadius: '12px', padding: '1rem', marginBottom: '1.5rem',
        textAlign: 'left', fontSize: '0.8125rem', color: '#3730a3',
        display: 'flex', gap: '0.75rem', alignItems: 'flex-start',
      }}>
        <Bell style={{ width: 20, height: 20, flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>Bildirishnoma</strong>
          <br />
          Ko'ngilli javob berganda sizga ilovada, SMS va Telegram orqali xabar beramiz.
          Agar 2 soat ichida javob kelmasa, boshqa ko'ngillilarni taklif qilamiz.
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <button className="soc-btn soc-btn--primary" onClick={onBackToHub} style={{ flex: 1 }}>
          <ArrowLeft style={{ width: 16, height: 16 }} />
          Bosh sahifaga
        </button>
      </div>
    </div>
  );
}
