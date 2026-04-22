/**
 * DailyCheckIn — Daily mood tracking and wellness check-in
 */
import { useState, useCallback } from 'react';
import { ArrowLeft, Check, Sun, Cloud, CloudRain, Zap, Moon, Heart, Activity, Brain, Coffee } from 'lucide-react';

interface DailyCheckInProps {
  onBack: () => void;
}

type MoodLevel = 1 | 2 | 3 | 4 | 5;
type WellnessArea = 'energy' | 'sleep' | 'social' | 'pain' | 'nutrition';

const MOOD_CONFIG: Record<MoodLevel, { emoji: string; label: string; color: string }> = {
  1: { emoji: '😢', label: 'Juda yomon', color: '#ef4444' },
  2: { emoji: '😕', label: 'Yomon', color: '#f97316' },
  3: { emoji: '😐', label: "O'rtacha", color: '#eab308' },
  4: { emoji: '😊', label: 'Yaxshi', color: '#22c55e' },
  5: { emoji: '🤩', label: 'Ajoyib', color: '#8b5cf6' },
};

const WELLNESS_AREAS: { key: WellnessArea; label: string; icon: typeof Heart }[] = [
  { key: 'energy', label: 'Energiya', icon: Zap },
  { key: 'sleep', label: 'Uyqu', icon: Moon },
  { key: 'social', label: 'Muloqot', icon: Heart },
  { key: 'pain', label: "Og'riq", icon: Activity },
  { key: 'nutrition', label: "Ovqatlanish", icon: Coffee },
];

interface CheckInEntry {
  date: string;
  mood: MoodLevel;
  wellness: Record<WellnessArea, number>;
  note: string;
}

const PAST_ENTRIES: CheckInEntry[] = [
  { date: '2026-04-21', mood: 4, wellness: { energy: 4, sleep: 3, social: 4, pain: 2, nutrition: 4 }, note: "Bugun yaxshi kun bo'ldi" },
  { date: '2026-04-20', mood: 3, wellness: { energy: 3, sleep: 2, social: 3, pain: 3, nutrition: 3 }, note: '' },
  { date: '2026-04-19', mood: 5, wellness: { energy: 5, sleep: 4, social: 5, pain: 1, nutrition: 4 }, note: "Ajoyib kun!" },
  { date: '2026-04-18', mood: 3, wellness: { energy: 2, sleep: 3, social: 2, pain: 3, nutrition: 3 }, note: '' },
  { date: '2026-04-17', mood: 4, wellness: { energy: 4, sleep: 4, social: 3, pain: 2, nutrition: 5 }, note: "Sport mashq qildim" },
  { date: '2026-04-16', mood: 2, wellness: { energy: 2, sleep: 2, social: 1, pain: 4, nutrition: 2 }, note: "Oyoq og'riydi" },
  { date: '2026-04-15', mood: 4, wellness: { energy: 3, sleep: 4, social: 4, pain: 2, nutrition: 4 }, note: '' },
];

export function DailyCheckIn({ onBack }: DailyCheckInProps) {
  const [step, setStep] = useState<'mood' | 'wellness' | 'note' | 'done'>('mood');
  const [selectedMood, setSelectedMood] = useState<MoodLevel | null>(null);
  const [wellness, setWellness] = useState<Record<WellnessArea, number>>({ energy: 3, sleep: 3, social: 3, pain: 3, nutrition: 3 });
  const [note, setNote] = useState('');

  const handleMoodSelect = useCallback((mood: MoodLevel) => {
    setSelectedMood(mood);
    setTimeout(() => setStep('wellness'), 300);
  }, []);

  const handleWellnessNext = useCallback(() => setStep('note'), []);
  const handleSubmit = useCallback(() => setStep('done'), []);

  const updateWellness = useCallback((area: WellnessArea, value: number) => {
    setWellness((prev) => ({ ...prev, [area]: value }));
  }, []);

  return (
    <div className="mentor-checkin">
      <div className="mentor-section-header">
        <button className="mentor-back-btn" onClick={onBack} aria-label="Orqaga">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="mentor-section-title">Kundalik tekshiruv</h1>
          <p className="mentor-section-subtitle">
            {step === 'done' ? "Saqlandi!" : `Qadam ${step === 'mood' ? '1' : step === 'wellness' ? '2' : '3'}/3`}
          </p>
        </div>
      </div>

      {/* Step 1: Mood */}
      {step === 'mood' && (
        <div className="mentor-checkin__card">
          <h2 className="mentor-checkin__question">Bugun o'zingizni qanday his qilyapsiz?</h2>
          <p className="mentor-checkin__hint">Eng mos kayfiyatni tanlang</p>
          <div className="mentor-mood-selector">
            {([1, 2, 3, 4, 5] as MoodLevel[]).map((level) => {
              const config = MOOD_CONFIG[level];
              const isSelected = selectedMood === level;
              return (
                <button
                  key={level}
                  className={`mentor-mood-option ${isSelected ? 'mentor-mood-option--selected' : ''}`}
                  onClick={() => handleMoodSelect(level)}
                  style={isSelected ? { borderColor: config.color, backgroundColor: `${config.color}10` } : {}}
                >
                  <span className="mentor-mood-option__emoji">{config.emoji}</span>
                  <span className="mentor-mood-option__label">{config.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Step 2: Wellness */}
      {step === 'wellness' && (
        <div className="mentor-checkin__card">
          <h2 className="mentor-checkin__question">Salomatlik ko'rsatkichlari</h2>
          <p className="mentor-checkin__hint">Har bir sohani 1 dan 5 gacha baholang</p>
          <div className="mentor-wellness-list">
            {WELLNESS_AREAS.map(({ key, label, icon: Icon }) => (
              <div key={key} className="mentor-wellness-item">
                <div className="mentor-wellness-item__label">
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </div>
                <div className="mentor-wellness-item__dots">
                  {[1, 2, 3, 4, 5].map((val) => (
                    <button
                      key={val}
                      className={`mentor-wellness-dot ${val <= wellness[key] ? 'mentor-wellness-dot--active' : ''}`}
                      onClick={() => updateWellness(key, val)}
                      aria-label={`${label} ${val}/5`}
                    />
                  ))}
                </div>
                <span className="mentor-wellness-item__value">{wellness[key]}/5</span>
              </div>
            ))}
          </div>
          <button className="mentor-btn mentor-btn--primary mentor-btn--full" onClick={handleWellnessNext}>
            Davom etish
          </button>
        </div>
      )}

      {/* Step 3: Note */}
      {step === 'note' && (
        <div className="mentor-checkin__card">
          <h2 className="mentor-checkin__question">Qo'shimcha eslatma</h2>
          <p className="mentor-checkin__hint">Bugun haqida bir necha so'z yozing (ixtiyoriy)</p>
          <textarea
            className="mentor-textarea"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Masalan: Bugun yaxshi mashq qildim, kayfiyatim ko'tarildi..."
            rows={4}
          />
          <button className="mentor-btn mentor-btn--primary mentor-btn--full" onClick={handleSubmit}>
            <Check className="h-4 w-4" /> Saqlash
          </button>
        </div>
      )}

      {/* Done */}
      {step === 'done' && selectedMood && (
        <div className="mentor-checkin__card mentor-checkin__done">
          <div className="mentor-checkin__done-emoji">{MOOD_CONFIG[selectedMood].emoji}</div>
          <h2 className="mentor-checkin__done-title">Saqlandi!</h2>
          <p className="mentor-checkin__done-text">
            Kundalik tekshiruvingiz muvaffaqiyatli saqlandi. 
            Ertaga ham davom eting! 💪
          </p>
          <button className="mentor-btn mentor-btn--outline" onClick={onBack}>
            Mentorga qaytish
          </button>
        </div>
      )}

      {/* Past 7 days mood chart */}
      <div className="mentor-checkin__history">
        <h3 className="mentor-checkin__history-title">So'nggi 7 kun</h3>
        <div className="mentor-mood-chart">
          {PAST_ENTRIES.map((entry) => {
            const config = MOOD_CONFIG[entry.mood];
            const dayName = new Date(entry.date).toLocaleDateString('uz-UZ', { weekday: 'short' });
            return (
              <div key={entry.date} className="mentor-mood-chart__item">
                <div
                  className="mentor-mood-chart__bar"
                  style={{ height: `${entry.mood * 20}%`, backgroundColor: config.color }}
                />
                <span className="mentor-mood-chart__emoji">{config.emoji}</span>
                <span className="mentor-mood-chart__day">{dayName}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
