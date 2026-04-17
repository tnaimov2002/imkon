/* LEGAL-REVIEW-REQUIRED */
import { PageLayout, PageHeader, Breadcrumbs, FeedbackWidget, ShareButtons, LastUpdatedBadge, TableOfContents } from '../_shared';
import { AlertTriangle } from 'lucide-react';

export function CookiePolicyPage() {
  return (
    <PageLayout
      title="Cookie siyosati"
      description="IMKON platformasida cookie fayllaridan qanday foydalanish haqida"
      relatedLinks={[
        { to: '/legal/privacy', label: "Maxfiylik siyosati" },
        { to: '/legal/terms', label: "Foydalanish shartlari" },
        { to: '/legal/accessibility-statement', label: "Accessibility bayonnomasi" },
      ]}
    >
      <PageHeader
        title="Cookie siyosati"
        subtitle="IMKON platformasi cookie fayllaridan qanday va nima uchun foydalanishi haqida batafsil"
        gradient="gray"
      >
        <Breadcrumbs items={[
          { label: "Huquqiy", to: "/legal/privacy" },
          { label: "Cookie siyosati" },
        ]} />
      </PageHeader>

      <section className="page-section">
        <div className="page-container page-container--legal">
          <div className="page-legal-layout">
            <aside>
              <TableOfContents />
            </aside>
            <div className="page-legal-content">
              <div className="page-legal-summary">
                <p className="page-legal-summary__title">Sodda tilda</p>
                <p className="page-legal-summary__text">
                  Cookie — bu veb-saytlar brauzeringizda saqlaydigan kichik matnli fayllar.
                  IMKON faqat platformaning ishlashi va xavfsizligi uchun zarur cookie fayllaridan foydalanadi.
                  Biz reklama cookie laridan FOYDALANMAYMIZ. Analitika cookie lari faqat sizning
                  ruxsatingiz bilan yoqiladi.
                </p>
              </div>

              <LastUpdatedBadge date="2026-yil 15-aprel" version="1.0" />

              <div className="page-disclaimer" style={{ marginTop: '20px' }}>
                <AlertTriangle size={20} className="page-disclaimer__icon" aria-hidden="true" />
                <span>Bu hujjat huquqiy ekspertiza jarayonidan o'tmagan.</span>
              </div>

              <h2 id="cookie-nima">1. Cookie nima?</h2>
              <p>
                Cookie — bu veb-sayt brauzeringizda saqlaydigan kichik matnli fayl. Ular veb-saytga
                sizning afzalliklaringizni eslab qolish, tizimga kirganingizni saqlash va
                platformani yaxshilash uchun ishlatiladi.
              </p>
              <p>
                Cookie lar zararli dastur emas va shaxsiy kompyuteringizga zarar yetkazmaydi.
              </p>

              <h2 id="toifalar">2. Cookie toifalari</h2>

              <h3 id="zarur-cookie">2.1. Zarur cookie lar (o'chirib bo'lmaydi)</h3>
              <p>
                Bu cookie lar platformaning ishlashi uchun mutlaqo zarur. Ularsiz tizimga
                kira olmaysiz yoki xavfsizlik funksiyalari ishlamaydi.
              </p>

              <h3 id="afzallik-cookie">2.2. Afzallik cookie lari</h3>
              <p>
                Sizning til tanlovi, maxsus imkoniyatlar sozlamalari (yuqori kontrast, shrift o'lchami),
                va boshqa afzalliklaringizni saqlaydi.
              </p>

              <h3 id="analitika-cookie">2.3. Analitika cookie lari (ruxsat asosida)</h3>
              <p>
                Biz PostHog analitika xizmatidan foydalanamiz. Bu cookie lar faqat sizning ruxsatingiz
                bilan yoqiladi va quyidagilarni kuzatadi: qaysi sahifalar ko'rilgani, qaysi funksiyalar
                ishlatilgani, va texnik xatolar.
              </p>

              <h3 id="reklama-cookie">2.4. Reklama cookie lari</h3>
              <p>
                <strong>IMKON reklama cookie laridan FOYDALANMAYDI.</strong> Biz foydalanuvchilarimizni
                kuzatib reklama ko'rsatmaymiz va uchinchi tomon reklama tarmoqlariga ma'lumot bermaymiz.
              </p>

              <h2 id="cookie-jadvali">3. Cookie fayllarining batafsil jadvali</h2>

              <table className="page-cookie-table" role="table">
                <thead>
                  <tr>
                    <th scope="col">Nomi</th>
                    <th scope="col">Maqsadi</th>
                    <th scope="col">Muddati</th>
                    <th scope="col">Tomon</th>
                    <th scope="col">Toifa</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>sb-access-token</td>
                    <td>Supabase autentifikatsiya tokeni</td>
                    <td>1 soat</td>
                    <td>Birinchi</td>
                    <td>Zarur</td>
                  </tr>
                  <tr>
                    <td>sb-refresh-token</td>
                    <td>Supabase tokenni yangilash</td>
                    <td>7 kun</td>
                    <td>Birinchi</td>
                    <td>Zarur</td>
                  </tr>
                  <tr>
                    <td>imkon_language</td>
                    <td>Foydalanuvchining til tanlovi</td>
                    <td>1 yil</td>
                    <td>Birinchi</td>
                    <td>Afzallik</td>
                  </tr>
                  <tr>
                    <td>imkon_theme</td>
                    <td>Yuqori kontrast rejimi sozlamalari</td>
                    <td>1 yil</td>
                    <td>Birinchi</td>
                    <td>Afzallik</td>
                  </tr>
                  <tr>
                    <td>imkon_font_scale</td>
                    <td>Shrift o'lchami sozlamalari</td>
                    <td>1 yil</td>
                    <td>Birinchi</td>
                    <td>Afzallik</td>
                  </tr>
                  <tr>
                    <td>imkon_reduce_motion</td>
                    <td>Harakatni kamaytirish sozlamasi</td>
                    <td>1 yil</td>
                    <td>Birinchi</td>
                    <td>Afzallik</td>
                  </tr>
                  <tr>
                    <td>ph_*</td>
                    <td>PostHog analitika sessiya identifikatori</td>
                    <td>1 yil</td>
                    <td>Uchinchi</td>
                    <td>Analitika</td>
                  </tr>
                  <tr>
                    <td>sentry-*</td>
                    <td>Sentry xato kuzatuv identifikatori</td>
                    <td>Sessiya</td>
                    <td>Uchinchi</td>
                    <td>Zarur</td>
                  </tr>
                  <tr>
                    <td>cookie_consent</td>
                    <td>Cookie rozilik holati</td>
                    <td>1 yil</td>
                    <td>Birinchi</td>
                    <td>Zarur</td>
                  </tr>
                </tbody>
              </table>

              <h2 id="uchinchi-tomon">4. Uchinchi tomon xizmatlari</h2>
              <ul>
                <li><strong>Supabase:</strong> Autentifikatsiya va ma'lumotlar bazasi — zarur cookie lar</li>
                <li><strong>PostHog:</strong> Analitika — ruxsat asosida</li>
                <li><strong>Sentry:</strong> Xato monitoringi — zarur cookie lar</li>
              </ul>

              <h2 id="boshqarish">5. Cookie larni boshqarish</h2>
              <h3>Platforma ichida</h3>
              <p>
                Profil sozlamalarida "Maxfiylik" bo'limida analitika cookie larini yoqish
                yoki o'chirish mumkin.
              </p>

              <h3>Brauzer orqali</h3>
              <ul>
                <li><strong>Chrome:</strong> Sozlamalar → Maxfiylik va xavfsizlik → Cookie lar</li>
                <li><strong>Firefox:</strong> Sozlamalar → Maxfiylik va Xavfsizlik → Cookie lar</li>
                <li><strong>Safari:</strong> Sozlamalar → Maxfiylik → Cookie larni boshqarish</li>
                <li><strong>Edge:</strong> Sozlamalar → Cookie lar va sayt ruxsatlari</li>
              </ul>
              <p>
                <strong>Eslatma:</strong> Zarur cookie larni o'chirsangiz, platforma to'g'ri ishlamasligi mumkin.
              </p>

              <h2 id="dnt">6. "Do Not Track" signali</h2>
              <p>
                IMKON brauzerning "Do Not Track" (DNT) signalini hurmat qiladi. Agar brauzeringizda
                DNT yoqilgan bo'lsa, biz analitika cookie larini yoqmaymiz.
              </p>

              <h2 id="ozgarishlar-cookie">7. Siyosatdagi o'zgarishlar</h2>
              <p>
                Cookie siyosatiga kiritilgan o'zgarishlar haqida platformada xabardor qilamiz.
              </p>

              <h2 id="aloqa-cookie">8. Bog'lanish</h2>
              <p>
                Cookie lar bo'yicha savollaringiz bo'lsa: privacy@imkon.uz
              </p>

              <div style={{ marginTop: '3rem' }}>
                <ShareButtons />
              </div>
              <div style={{ marginTop: '2rem' }}>
                <FeedbackWidget pagePath="/legal/cookies" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageLayout>
  );
}
