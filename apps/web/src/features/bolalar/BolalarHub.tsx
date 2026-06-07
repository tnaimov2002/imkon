/**
 * BolalarHub — Landing page for Children with Disabilities module
 */
import { Heart, TrendingUp, Stethoscope, GraduationCap, Users, ArrowRight, Sparkles, Shield } from 'lucide-react';

interface BolalarHubProps {
  onGoTracker: () => void;
  onGoTherapy: () => void;
  onGoEducation: () => void;
  onGoCommunity: () => void;
}

const HERO_STATS = [
  { label: "Bolalar ro'yxatda", value: '1,280+', icon: '👶' },
  { label: "Terapiya seanslari", value: '8,500+', icon: '🏥' },
  { label: "Ota-onalar guruhi", value: '340+', icon: '👨‍👩‍👦' },
];

export function BolalarHub({ onGoTracker, onGoTherapy, onGoEducation, onGoCommunity }: BolalarHubProps) {
  return (
    <div className="bolalar-hub">
      {/* Hero */}
      <section className="bolalar-hero" aria-labelledby="bolalar-title">
        <div className="bolalar-hero__content">
          <div className="bolalar-hero__badge">
            <Heart className="h-4 w-4" />
            <span>IMKON Bolalar</span>
          </div>
          <h1 id="bolalar-title" className="bolalar-hero__title">
            Har bir bola — alohida olam
          </h1>
          <p className="bolalar-hero__subtitle">
            Nogironligi bor bolalarni qo'llab-quvvatlash platformasi. Rivojlanish kuzatuvi, 
            terapiya, inklyuziv ta'lim va ota-onalar hamjamiyati — barchasi bir joyda.
          </p>
          <div className="bolalar-hero__stats">
            {HERO_STATS.map((stat) => (
              <div key={stat.label} className="bolalar-hero__stat">
                <span className="bolalar-hero__stat-icon">{stat.icon}</span>
                <span className="bolalar-hero__stat-value">{stat.value}</span>
                <span className="bolalar-hero__stat-label">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bolalar-hero__art" aria-hidden="true">
          <Sparkles className="h-24 w-24 bolalar-hero__sparkle" />
        </div>
      </section>

      {/* Feature Cards */}
      <section className="bolalar-features" aria-label="Bolalar xususiyatlari">
        <div className="bolalar-features__grid">
          {/* Tracker Card */}
          <button className="bolalar-card" onClick={onGoTracker} aria-label="Rivojlanish kuzatuvchisi">
            <div className="bolalar-card__icon bolalar-card__icon--teal">
              <TrendingUp className="h-6 w-6" />
            </div>
            <h2 className="bolalar-card__title">Rivojlanish kuzatuvi</h2>
            <p className="bolalar-card__desc">
              Bolangizning rivojlanish bosqichlarini kuzating. Nutq, harakat, ijtimoiy ko'nikmalar — 
              individual rejalar va tavsiyalar.
            </p>
            <div className="bolalar-card__tags">
              <span className="bolalar-tag">Nutq</span>
              <span className="bolalar-tag">Harakat</span>
              <span className="bolalar-tag">Ijtimoiy</span>
              <span className="bolalar-tag">Kognitiv</span>
            </div>
            <div className="bolalar-card__footer">
              <span>Kuzatuvni boshlash</span>
              <ArrowRight className="h-4 w-4" />
            </div>
          </button>

          {/* Therapy Card */}
          <button className="bolalar-card" onClick={onGoTherapy} aria-label="Terapiya topish">
            <div className="bolalar-card__icon bolalar-card__icon--rose">
              <Stethoscope className="h-6 w-6" />
            </div>
            <h2 className="bolalar-card__title">Terapiya va mutaxassislar</h2>
            <p className="bolalar-card__desc">
              Logopled, psixolog, fizioterapevt — bolangizga kerakli mutaxassislarni toping. 
              Reyting va sharhlar bilan.
            </p>
            <div className="bolalar-card__tags">
              <span className="bolalar-tag">Logoped</span>
              <span className="bolalar-tag">Psixolog</span>
              <span className="bolalar-tag">Fizioterapiya</span>
            </div>
            <div className="bolalar-card__footer">
              <span>Mutaxassis topish</span>
              <ArrowRight className="h-4 w-4" />
            </div>
          </button>

          {/* Education Card */}
          <button className="bolalar-card" onClick={onGoEducation} aria-label="Inklyuziv ta'lim">
            <div className="bolalar-card__icon bolalar-card__icon--blue">
              <GraduationCap className="h-6 w-6" />
            </div>
            <h2 className="bolalar-card__title">Inklyuziv ta'lim</h2>
            <p className="bolalar-card__desc">
              Maxsus va inklyuziv maktablar, uy ta'limi, onlayn kurslar — bolangiz uchun 
              eng yaxshi ta'lim yo'lini tanlang.
            </p>
            <div className="bolalar-card__tags">
              <span className="bolalar-tag">Maktab</span>
              <span className="bolalar-tag">Uy ta'limi</span>
              <span className="bolalar-tag">Onlayn</span>
            </div>
            <div className="bolalar-card__footer">
              <span>Ta'lim resurslari</span>
              <ArrowRight className="h-4 w-4" />
            </div>
          </button>

          {/* Community Card */}
          <button className="bolalar-card" onClick={onGoCommunity} aria-label="Ota-onalar hamjamiyati">
            <div className="bolalar-card__icon bolalar-card__icon--amber">
              <Users className="h-6 w-6" />
            </div>
            <h2 className="bolalar-card__title">Ota-onalar hamjamiyati</h2>
            <p className="bolalar-card__desc">
              Tajriba almashing, bir-birini qo'llab-quvvatlash. Siz yolg'iz emassiz — 
              minglab ota-onalar sizning yelkangizda.
            </p>
            <div className="bolalar-card__tags">
              <span className="bolalar-tag">Forum</span>
              <span className="bolalar-tag">Guruhlar</span>
              <span className="bolalar-tag">Tadbirlar</span>
            </div>
            <div className="bolalar-card__footer">
              <span>Hamjamiyatga qo'shilish</span>
              <ArrowRight className="h-4 w-4" />
            </div>
          </button>
        </div>
      </section>

      {/* Trust Banner */}
      <section className="bolalar-trust" aria-label="Xavfsizlik kafolati">
        <Shield className="h-6 w-6 bolalar-trust__icon" />
        <div>
          <h3 className="bolalar-trust__title">Bolangiz ma'lumotlari to'liq himoyalangan</h3>
          <p className="bolalar-trust__desc">
            Barcha tibbiy va ta'lim ma'lumotlari shifrlangan. Faqat siz ruxsat bergan 
            mutaxassislar ko'ra oladi. GDPR va O'zbekiston qonunlariga mos.
          </p>
        </div>
      </section>
    </div>
  );
}
