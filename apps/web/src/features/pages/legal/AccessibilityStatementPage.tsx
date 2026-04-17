/* LEGAL-REVIEW-REQUIRED */
import { PageLayout, PageHeader, Breadcrumbs, FeedbackWidget, ShareButtons, LastUpdatedBadge, TableOfContents } from '../_shared';
import { CheckCircle, AlertTriangle } from 'lucide-react';

export function AccessibilityStatementPage() {
  return (
    <PageLayout
      title="Accessibility bayonnomasi"
      description="IMKON platformasining maxsus imkoniyatlar bo'yicha bayonnomasi va WCAG 2.2 AAA muvofiqlik holati"
      relatedLinks={[
        { to: '/modules/accessibility', label: "Maxsus imkoniyatlar moduli" },
        { to: '/legal/privacy', label: "Maxfiylik siyosati" },
        { to: '/help', label: "Yordam markazi" },
        { to: '/contact', label: "Bog'lanish" },
      ]}
    >
      <PageHeader
        title="Accessibility bayonnomasi"
        subtitle="IMKON ning maxsus imkoniyatlar bo'yicha majburiyatlari va WCAG 2.2 standarlariga muvofiqligi"
        gradient="purple"
      >
        <Breadcrumbs items={[
          { label: "Huquqiy", to: "/legal/privacy" },
          { label: "Accessibility bayonnomasi" },
        ]} />
      </PageHeader>

      <section className="page-section">
        <div className="page-container page-container--legal">
          <div className="page-legal-layout">
            <aside>
              <TableOfContents />
            </aside>
            <div className="page-legal-content">
              <LastUpdatedBadge date="2026-yil 15-aprel" version="1.0" />

              <h2 id="majburiyat">1. Majburiyat bayonoti</h2>
              <p>
                IMKON platformasi nogironligi bo'lgan shaxslar uchun yaratilgan bo'lib,
                barcha foydalanuvchilarga teng va to'siqsiz raqamli tajriba ta'minlashga intiladi.
                Biz maxsus imkoniyatlarni qadriyat sifatida qabul qilamiz va platformamizning
                har bir elementi barcha foydalanuvchilar uchun qulay bo'lishini kafolatlashga harakat qilamiz.
              </p>

              <h2 id="muvofiqlik">2. Muvofiqlik holati</h2>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '16px', background: 'var(--page-bg-accent)', borderRadius: '12px', marginBottom: '16px' }}>
                <CheckCircle size={24} style={{ color: 'var(--page-success)', flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                <div>
                  <strong>Maqsad:</strong> WCAG 2.2 AAA darajasi
                  <br />
                  <strong>Joriy holat:</strong> Qisman muvofiq (WCAG 2.2 AA darajasi to'liq qoniqtiriladi, AAA darajasi bo'yicha ish davom etmoqda)
                </div>
              </div>
              <p>Hozirda quyidagi standartlarga to'liq mos kelamiz:</p>
              <ul>
                <li>WCAG 2.2 AA — barcha sahifalar</li>
                <li>WAI-ARIA 1.2 — barcha interaktiv elementlar</li>
                <li>Section 508 (AQSh standarti) — qisman</li>
              </ul>

              <h3>Ma'lum istisnolar</h3>
              <ul>
                <li>Audio/video kontent hali to'liq imo-ishora tarjimasi bilan ta'minlanmagan (2026 Q3 gacha rejalashtirilgan)</li>
                <li>Uchinchi tomon tarkibiy qismlari (OpenStreetMap) to'liq nazorat qilinmaydi</li>
                <li>PDF hujjatlar maxsus imkoniyatlar standartlariga moslashtirish jarayonida</li>
              </ul>

              <h2 id="funksiyalar">3. Amalga oshirilgan maxsus imkoniyat funksiyalari</h2>
              <ul>
                <li><strong>Ovoz orqali navigatsiya:</strong> Barcha asosiy funksiyalar ovoz buyrug'i orqali boshqariladi</li>
                <li><strong>Ekran o'qish moslashtirish:</strong> NVDA, JAWS, VoiceOver, TalkBack bilan to'liq mos</li>
                <li><strong>Imo-ishora tili:</strong> O'zbek imo-ishora tilida video qo'llanmalar</li>
                <li><strong>Soddalashtirilgan til:</strong> Barcha asosiy kontent oddiy tilda taqdim etiladi</li>
                <li><strong>Yuqori kontrast rejimlari:</strong> 4 xil kontrast rejimi (oq-qora, qora-oq, sariq-qora, standart)</li>
                <li><strong>Shrift o'lchamini o'zgartirish:</strong> 100% dan 300% gacha</li>
                <li><strong>Klaviatura navigatsiyasi:</strong> Barcha funksiyalar faqat klaviatura orqali ishlatilishi mumkin</li>
                <li><strong>Harakatni kamaytirish:</strong> Animatsiyalarni o'chirish imkoniyati</li>
                <li><strong>Fokus ko'rsatkichi:</strong> 3px to'q sariq rangda ko'rinadigan fokus halqasi</li>
                <li><strong>Tegish maqsadi:</strong> Barcha interaktiv elementlar kamida 44×44px</li>
                <li><strong>Rang kontrasti:</strong> Matn uchun kamida 7:1 nisbat (AAA darajasi)</li>
                <li><strong>Skip linklar:</strong> Har bir sahifada asosiy kontentga o'tish havolasi</li>
              </ul>

              <h2 id="yordamchi-texnologiya">4. Yordamchi texnologiyalar bilan moslik</h2>

              <table className="page-cookie-table" role="table">
                <thead>
                  <tr>
                    <th scope="col">Texnologiya</th>
                    <th scope="col">Versiya</th>
                    <th scope="col">Platforma</th>
                    <th scope="col">Moslik</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>NVDA</td>
                    <td>2024.1+</td>
                    <td>Windows</td>
                    <td>✅ To'liq</td>
                  </tr>
                  <tr>
                    <td>JAWS</td>
                    <td>2024+</td>
                    <td>Windows</td>
                    <td>✅ To'liq</td>
                  </tr>
                  <tr>
                    <td>VoiceOver</td>
                    <td>macOS 14+</td>
                    <td>macOS/iOS</td>
                    <td>✅ To'liq</td>
                  </tr>
                  <tr>
                    <td>TalkBack</td>
                    <td>14.1+</td>
                    <td>Android</td>
                    <td>✅ To'liq</td>
                  </tr>
                  <tr>
                    <td>Dragon NaturallySpeaking</td>
                    <td>16+</td>
                    <td>Windows</td>
                    <td>✅ To'liq</td>
                  </tr>
                  <tr>
                    <td>Voice Control</td>
                    <td>macOS 14+</td>
                    <td>macOS/iOS</td>
                    <td>✅ To'liq</td>
                  </tr>
                  <tr>
                    <td>Switch Control</td>
                    <td>—</td>
                    <td>iOS/macOS</td>
                    <td>✅ To'liq</td>
                  </tr>
                  <tr>
                    <td>ZoomText</td>
                    <td>2024+</td>
                    <td>Windows</td>
                    <td>✅ To'liq</td>
                  </tr>
                </tbody>
              </table>

              <h2 id="test-usul">5. Sinov usullari</h2>
              <ul>
                <li><strong>Avtomatik sinov:</strong> axe-core, Lighthouse Accessibility (har bir deployment da)</li>
                <li><strong>Qo'lda sinov:</strong> Klaviatura navigatsiyasi, ekran o'qish vositasi (har hafta)</li>
                <li><strong>Foydalanuvchilar bilan sinov:</strong> Nogironligi bo'lgan shaxslar bilan UX tadqiqotlari (har chorakda)</li>
                <li><strong>Tekshirish chastotasi:</strong> CI/CD pipeline har bir code push da avtomatik audit bajaradi</li>
              </ul>

              <h2 id="cheklovlar">6. Ma'lum cheklovlar</h2>
              <p>Biz quyidagi cheklovlarni tan olamiz va ularni hal qilish ustida ishlaymiz:</p>
              <ul>
                <li>Real-vaqt videochat funksiyasi hali to'liq ekran o'qish moslashuvi bilan ta'minlanmagan</li>
                <li>Ba'zi murakkab jadvallar mobil qurilmalarda gorizontal aylantirishni talab qiladi</li>
                <li>PDF formatdagi hujjatlar (sertifikatlar) maxsus imkoniyatlar standartlariga moslashtirish jarayonida</li>
              </ul>

              <h2 id="qayta-aloqa">7. Qayta aloqa mexanizmi</h2>
              <p>
                Maxsus imkoniyatlar bilan bog'liq muammolarni xabar qilish uchun:
              </p>
              <ul>
                <li><strong>Email:</strong> accessibility@imkon.uz</li>
                <li><strong>Telefon:</strong> +998 (XX) XXX-XX-XX (imo-ishora tarjimoni bilan)</li>
                <li><strong>Forma:</strong> <a href="/contact">Bog'lanish sahifasi</a></li>
                <li><strong>Javob muddati:</strong> 5 ish kuni</li>
              </ul>

              <h2 id="amalga-oshirish">8. Amalga oshirish tartibi</h2>
              <p>
                Agar muammongiz 10 ish kuni ichida hal qilinmasa, siz O'zbekiston Respublikasi
                Axborot texnologiyalari va kommunikatsiyalarini rivojlantirish vazirligiga murojaat
                qilishingiz mumkin.
              </p>

              <h2 id="audit">9. Oxirgi audit va keyingi rejalashtirilgan audit</h2>
              <ul>
                <li><strong>Oxirgi audit sanasi:</strong> 2026-yil 10-aprel</li>
                <li><strong>Audit turi:</strong> Ichki (axe-core + qo'lda) + tashqi (foydalanuvchilar bilan)</li>
                <li><strong>Keyingi rejalashtirilgan audit:</strong> 2026-yil 15-iyul</li>
              </ul>

              <h2 id="texnik">10. Texnik spetsifikatsiyalar</h2>
              <p>IMKON platformasi quyidagi texnologiyalarga tayanadi:</p>
              <ul>
                <li>HTML5, CSS3, JavaScript (React)</li>
                <li>WAI-ARIA 1.2</li>
                <li>SVG (ikonkalar uchun)</li>
                <li>Responsive Web Design</li>
              </ul>
              <p>Platforma quyidagi brauzerlarda sinab ko'rilgan:</p>
              <ul>
                <li>Chrome 120+</li>
                <li>Firefox 120+</li>
                <li>Safari 17+</li>
                <li>Edge 120+</li>
              </ul>

              <h2 id="tasdiqlash">11. Rasmiy tasdiqlash</h2>
              <p>
                Ushbu bayonnoma IMKON jamoasi tomonidan 2026-yil 15-aprel kuni tasdiqlangandir.
                {/* <!-- TODO: verify — CEO yoki CTO imzosi qo'shilishi kerak --> */}
              </p>

              <div style={{ marginTop: '3rem' }}>
                <ShareButtons />
              </div>
              <div style={{ marginTop: '2rem' }}>
                <FeedbackWidget pagePath="/legal/accessibility-statement" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageLayout>
  );
}
