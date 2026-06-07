/**
 * OilaHub — Family Hub landing with 4 feature cards
 */
import { useTranslation } from 'react-i18next';
import { Users, Calendar, FolderOpen, MessageCircle, Heart, Shield, ArrowRight } from 'lucide-react';

interface OilaHubProps {
  onGoMembers: () => void;
  onGoCalendar: () => void;
  onGoResources: () => void;
  onGoChat: () => void;
}

const HERO_STATS = [
  { label: "Oilalar ro'yxatga olingan", value: '2,450+', icon: '👪' },
  { label: "Uchrashuvlar rejalashtir.", value: '12,800+', icon: '📅' },
  { label: "Hujjatlar ulashilgan", value: '5,300+', icon: '📄' },
];

export function OilaHub({ onGoMembers, onGoCalendar, onGoResources, onGoChat }: OilaHubProps) {
  const { t } = useTranslation();

  return (
    <div className="oila-hub">
      {/* Hero Section */}
      <section className="oila-hero" aria-labelledby="oila-title">
        <div className="oila-hero__content">
          <div className="oila-hero__badge">
            <Heart className="h-4 w-4" />
            <span>IMKON Oila</span>
          </div>
          <h1 id="oila-title" className="oila-hero__title">
            Oila markazi
          </h1>
          <p className="oila-hero__subtitle">
            Oilangizni birlashtiring, resurslarni ulashing va bir-biringizni qo'llab-quvvatlang. 
            Vasiylik, parvarishlash va oilaviy rejalashtirish — barchasi bir joyda.
          </p>
          <div className="oila-hero__stats">
            {HERO_STATS.map((stat) => (
              <div key={stat.label} className="oila-hero__stat">
                <span className="oila-hero__stat-icon">{stat.icon}</span>
                <span className="oila-hero__stat-value">{stat.value}</span>
                <span className="oila-hero__stat-label">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Cards Grid */}
      <section className="oila-features" aria-label="Oila xususiyatlari">
        <div className="oila-features__grid">
          {/* Members Card */}
          <button
            className="oila-card oila-card--members"
            onClick={onGoMembers}
            aria-label="Oila a'zolarini boshqarish"
          >
            <div className="oila-card__icon oila-card__icon--blue">
              <Users className="h-6 w-6" />
            </div>
            <h2 className="oila-card__title">Oila a'zolari</h2>
            <p className="oila-card__desc">
              A'zolarni qo'shing, rollarni belgilang. Vasiy, parvarishlovchi yoki oila boshlig'i sifatida boshqaring.
            </p>
            <div className="oila-card__meta">
              <span className="oila-card__count">0 a'zo</span>
              <ArrowRight className="h-4 w-4 oila-card__arrow" />
            </div>
          </button>

          {/* Calendar Card */}
          <button
            className="oila-card oila-card--calendar"
            onClick={onGoCalendar}
            aria-label="Oila taqvimini ko'rish"
          >
            <div className="oila-card__icon oila-card__icon--green">
              <Calendar className="h-6 w-6" />
            </div>
            <h2 className="oila-card__title">Oila taqvimi</h2>
            <p className="oila-card__desc">
              Shifokor uchrashuvlari, imtihonlar, davlat xizmatlari — barcha muhim sanalarni bir joyda kuzating.
            </p>
            <div className="oila-card__meta">
              <span className="oila-card__count">0 voqea</span>
              <ArrowRight className="h-4 w-4 oila-card__arrow" />
            </div>
          </button>

          {/* Resources Card */}
          <button
            className="oila-card oila-card--resources"
            onClick={onGoResources}
            aria-label="Oila resurslarini ko'rish"
          >
            <div className="oila-card__icon oila-card__icon--amber">
              <FolderOpen className="h-6 w-6" />
            </div>
            <h2 className="oila-card__title">Resurslar</h2>
            <p className="oila-card__desc">
              Muhim hujjatlar, imtiyozlar va yordam dasturlarini oila a'zolari bilan ulashing.
            </p>
            <div className="oila-card__meta">
              <span className="oila-card__count">0 resurs</span>
              <ArrowRight className="h-4 w-4 oila-card__arrow" />
            </div>
          </button>

          {/* Chat Card */}
          <button
            className="oila-card oila-card--chat"
            onClick={onGoChat}
            aria-label="Oila chatiga o'tish"
          >
            <div className="oila-card__icon oila-card__icon--purple">
              <MessageCircle className="h-6 w-6" />
            </div>
            <h2 className="oila-card__title">Oila chati</h2>
            <p className="oila-card__desc">
              Oila a'zolari bilan xabar almashing, muhim yangiliklar va eslatmalarni ulashing.
            </p>
            <div className="oila-card__meta">
              <span className="oila-card__count">Yangi xabarlar</span>
              <ArrowRight className="h-4 w-4 oila-card__arrow" />
            </div>
          </button>
        </div>
      </section>

      {/* Trust Banner */}
      <section className="oila-trust" aria-label="Xavfsizlik kafolati">
        <div className="oila-trust__content">
          <Shield className="h-6 w-6 oila-trust__icon" />
          <div>
            <h3 className="oila-trust__title">Oila ma'lumotlari himoyalangan</h3>
            <p className="oila-trust__desc">
              Barcha oilaviy ma'lumotlar shifrlangan va faqat ruxsat berilgan a'zolarga ko'rinadi.
              Siz kimga qanday huquq berishni to'liq nazorat qilasiz.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
