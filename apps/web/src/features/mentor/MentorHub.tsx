/**
 * MentorHub — AI Life Coach landing with greeting, streak, and feature cards
 */
import { Target, Sun, BookOpen, Sparkles, ArrowRight, Flame, TrendingUp, Brain } from 'lucide-react';

interface MentorHubProps {
  onGoGoals: () => void;
  onGoCheckIn: () => void;
  onGoJournal: () => void;
  onGoInsights: () => void;
}

const GREETING_MESSAGES = [
  "Bugun o'zingizni qanday his qilyapsiz?",
  "Har bir qadam — katta yutuq!",
  "Siz bugun ham ajoyib ish qilyapsiz!",
  "Kichik maqsadlar — katta o'zgarishlar!",
];

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Xayrli tong';
  if (hour < 18) return 'Xayrli kun';
  return 'Xayrli kech';
}

export function MentorHub({ onGoGoals, onGoCheckIn, onGoJournal, onGoInsights }: MentorHubProps) {
  const greeting = getGreeting();
  const motivational = GREETING_MESSAGES[Math.floor(Math.random() * GREETING_MESSAGES.length)];

  return (
    <div className="mentor-hub">
      {/* Hero */}
      <section className="mentor-hero" aria-labelledby="mentor-title">
        <div className="mentor-hero__content">
          <div className="mentor-hero__badge">
            <Brain className="h-4 w-4" />
            <span>IMKON Mentor</span>
          </div>
          <h1 id="mentor-title" className="mentor-hero__title">
            {greeting}! 👋
          </h1>
          <p className="mentor-hero__subtitle">{motivational}</p>

          {/* Streak & Stats */}
          <div className="mentor-hero__stats">
            <div className="mentor-hero__stat mentor-hero__stat--streak">
              <Flame className="h-5 w-5" />
              <div>
                <span className="mentor-hero__stat-value">7</span>
                <span className="mentor-hero__stat-label">kun ketma-ket</span>
              </div>
            </div>
            <div className="mentor-hero__stat">
              <Target className="h-5 w-5" />
              <div>
                <span className="mentor-hero__stat-value">3/5</span>
                <span className="mentor-hero__stat-label">maqsad bajarildi</span>
              </div>
            </div>
            <div className="mentor-hero__stat">
              <TrendingUp className="h-5 w-5" />
              <div>
                <span className="mentor-hero__stat-value">+12%</span>
                <span className="mentor-hero__stat-label">haftalik o'sish</span>
              </div>
            </div>
          </div>
        </div>
        <div className="mentor-hero__art" aria-hidden="true">
          <Sparkles className="h-32 w-32" />
        </div>
      </section>

      {/* Quick Actions */}
      <section className="mentor-quick-actions" aria-label="Tezkor harakatlar">
        <button className="mentor-quick-action mentor-quick-action--checkin" onClick={onGoCheckIn}>
          <Sun className="h-6 w-6" />
          <span>Kundalik tekshiruv</span>
          <span className="mentor-quick-action__hint">Bugungi kayfiyatingizni yozib qo'ying</span>
        </button>
      </section>

      {/* Feature Cards */}
      <section className="mentor-features" aria-label="Mentor xususiyatlari">
        <div className="mentor-features__grid">
          <button className="mentor-card" onClick={onGoGoals} aria-label="Maqsadlar">
            <div className="mentor-card__icon mentor-card__icon--orange">
              <Target className="h-6 w-6" />
            </div>
            <h2 className="mentor-card__title">Maqsadlar</h2>
            <p className="mentor-card__desc">
              Shaxsiy maqsadlar qo'ying, kichik bosqichlarga bo'ling va har kungi 
              progressingizni kuzating.
            </p>
            <div className="mentor-card__footer">
              <span>3 faol maqsad</span>
              <ArrowRight className="h-4 w-4" />
            </div>
          </button>

          <button className="mentor-card" onClick={onGoJournal} aria-label="Jurnal">
            <div className="mentor-card__icon mentor-card__icon--indigo">
              <BookOpen className="h-6 w-6" />
            </div>
            <h2 className="mentor-card__title">Kundalik jurnal</h2>
            <p className="mentor-card__desc">
              Fikrlaringiz, his-tuyg'ularingiz va tajribalaringizni yozib boring. 
              AI mentor sizga tahlil beradi.
            </p>
            <div className="mentor-card__footer">
              <span>12 yozuv</span>
              <ArrowRight className="h-4 w-4" />
            </div>
          </button>

          <button className="mentor-card" onClick={onGoInsights} aria-label="AI tahlil">
            <div className="mentor-card__icon mentor-card__icon--emerald">
              <Sparkles className="h-6 w-6" />
            </div>
            <h2 className="mentor-card__title">AI tahlil</h2>
            <p className="mentor-card__desc">
              Sun'iy intellekt sizning o'sish yo'lingizni tahlil qiladi va shaxsiy 
              tavsiyalar beradi.
            </p>
            <div className="mentor-card__footer">
              <span>3 yangi tavsiya</span>
              <ArrowRight className="h-4 w-4" />
            </div>
          </button>
        </div>
      </section>

      {/* AI Motivation Quote */}
      <section className="mentor-motivation" aria-label="Motivatsiya">
        <div className="mentor-motivation__content">
          <Sparkles className="h-5 w-5 mentor-motivation__icon" />
          <blockquote className="mentor-motivation__quote">
            "Eng katta g'alaba — o'z-o'zingizga ishonishdan boshlanadi. Har bir qadam muhim,
            har bir harakat kuch beradi."
          </blockquote>
          <cite className="mentor-motivation__author">— IMKON Mentor AI</cite>
        </div>
      </section>
    </div>
  );
}
