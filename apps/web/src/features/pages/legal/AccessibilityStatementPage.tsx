/* LEGAL-REVIEW-REQUIRED */
import { PageLayout, PageHeader, Breadcrumbs, FeedbackWidget, ShareButtons, LastUpdatedBadge, TableOfContents } from '../_shared';
import { AlertTriangle } from 'lucide-react';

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
        subtitle="IMKON ning maxsus imkoniyatlar bo'yicha majburiyatlari va WCAG 2.2 maqsadlari"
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
                <AlertTriangle size={24} style={{ color: 'var(--page-warning, #b45309)', flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                <div>
                  <strong>Maqsad:</strong> WCAG 2.2 AAA darajasi
                  <br />
                  <strong>Joriy holat:</strong> Qisman muvofiq. Platforma WCAG 2.2 AA va AAA tamoyillarini
                  ko'zlab loyihalashtirilgan (kamida 44×44px tegish maydoni, ko'rinadigan fokus halqasi,
                  yuqori kontrast va shrift o'lchami sozlamalari), biroq to'liq rasmiy auditdan o'tkazilmagan.
                </div>
              </div>
              <p>Platforma dizayni quyidagi tamoyillarni ko'zlaydi:</p>
              <ul>
                <li>WCAG 2.2 (AA/AAA tamoyillari) asosida ishlab chiqilgan komponentlar</li>
                <li>WAI-ARIA — interaktiv elementlarda rol va holat atributlari</li>
                <li>Semantik HTML va klaviatura bilan boshqarish</li>
              </ul>
              <p style={{ fontSize: '0.875rem', color: 'var(--page-fg-muted)' }}>
                Eslatma: yuqoridagilar dizayn maqsadlari bo'lib, har bir sahifaning to'liq muvofiqligi
                hali mustaqil audit bilan tasdiqlanmagan.
              </p>

              <h3>Ma'lum istisnolar</h3>
              <ul>
                <li>Audio/video kontent hali to'liq imo-ishora tarjimasi bilan ta'minlanmagan</li>
                <li>Uchinchi tomon tarkibiy qismlari (masalan, tashqi xarita xizmatlari) to'liq nazorat qilinmaydi</li>
                <li>PDF hujjatlar maxsus imkoniyatlar standartlariga moslashtirish jarayonida</li>
              </ul>

              <h2 id="funksiyalar">3. Amalga oshirilgan maxsus imkoniyat funksiyalari</h2>
              <p>Platformada quyidagi maxsus imkoniyat funksiyalari amalga oshirilgan:</p>
              <ul>
                <li><strong>Soddalashtirilgan til rejimi:</strong> Asosiy kontentni oddiy tilda ko'rsatish imkoniyati</li>
                <li><strong>Yuqori kontrast rejimlari:</strong> Bir nechta kontrast rejimi (oq-qora, qora-oq, sariq-qora va standart)</li>
                <li><strong>Shrift o'lchamini o'zgartirish:</strong> Matnni kattalashtirish/kichiklashtirish sozlamasi</li>
                <li><strong>Klaviatura navigatsiyasi:</strong> Sahifalar klaviatura orqali boshqarilishi uchun loyihalashtirilgan</li>
                <li><strong>Harakatni kamaytirish:</strong> Animatsiyalarni kamaytirish/o'chirish imkoniyati (tizim sozlamasini ham hisobga oladi)</li>
                <li><strong>Ko'rinadigan fokus ko'rsatkichi:</strong> Interaktiv elementlarda aniq fokus halqasi</li>
                <li><strong>Tegish maydoni:</strong> Interaktiv elementlar kamida 44×44px o'lchamda</li>
                <li><strong>Skip-link:</strong> Asosiy kontentga to'g'ridan-to'g'ri o'tish havolasi</li>
                <li><strong>Semantik HTML va ARIA:</strong> Ekran o'qish dasturlari uchun rol va holat atributlari</li>
              </ul>
              <p style={{ fontSize: '0.875rem', color: 'var(--page-fg-muted)' }}>
                Ovoz orqali boshqarish va imo-ishora tili kabi ayrim funksiyalar bosqichma-bosqich
                joriy etilmoqda; ularning qamrovi hozircha cheklangan.
              </p>

              <h2 id="yordamchi-texnologiya">4. Yordamchi texnologiyalar bilan moslik</h2>
              <p>
                Platforma standart veb-texnologiyalar (semantik HTML, WAI-ARIA) asosida qurilgan
                bo'lib, mashhur ekran o'qish dasturlari va brauzer maxsus imkoniyat vositalari bilan
                ishlashi uchun loyihalashtirilgan. Quyidagi vositalar bilan moslik <em>mo'ljallangan</em>,
                ammo har bir versiya bo'yicha to'liq mustaqil sinovdan o'tkazilmagan:
              </p>
              <ul>
                <li>NVDA (Windows)</li>
                <li>VoiceOver (macOS / iOS)</li>
                <li>TalkBack (Android)</li>
                <li>Brauzerga o'rnatilgan masshtablash va yuqori kontrast rejimlari</li>
              </ul>
              <p style={{ fontSize: '0.875rem', color: 'var(--page-fg-muted)' }}>
                Agar biron-bir yordamchi texnologiya bilan muammoga duch kelsangiz, iltimos quyidagi
                qayta aloqa kanali orqali bizga xabar bering — bu bizga muvofiqlikni yaxshilashga yordam beradi.
              </p>

              <h2 id="test-usul">5. Sinov usullari</h2>
              <p>Maxsus imkoniyat sifati quyidagi usullar bilan tekshiriladi:</p>
              <ul>
                <li><strong>Komponent dizayni:</strong> UI komponentlari kutubxonasi maxsus imkoniyat tamoyillari (tegish maydoni, fokus, kontrast) asosida qurilgan</li>
                <li><strong>Qo'lda tekshirish:</strong> Klaviatura navigatsiyasi va asosiy oqimlar ishlab chiqish davomida sinovdan o'tkaziladi</li>
                <li><strong>Rejalashtirilgan:</strong> Avtomatlashtirilgan audit (masalan, axe-core/Lighthouse) va nogironligi bo'lgan foydalanuvchilar bilan sinovlarni muntazam joriy etish</li>
              </ul>
              <p style={{ fontSize: '0.875rem', color: 'var(--page-fg-muted)' }}>
                Eslatma: hozircha tashqi/mustaqil rasmiy audit o'tkazilmagan.
              </p>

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

              <h2 id="audit">9. Audit holati</h2>
              <ul>
                <li><strong>Rasmiy mustaqil audit:</strong> Hozircha o'tkazilmagan</li>
                <li><strong>Joriy tekshiruv:</strong> Ichki — qo'lda klaviatura va komponent darajasidagi tekshiruvlar</li>
                <li><strong>Reja:</strong> Avtomatlashtirilgan va foydalanuvchilar ishtirokidagi auditlarni joriy etish</li>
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

              <h2 id="tasdiqlash">11. Bayonnoma haqida</h2>
              <p>
                Ushbu bayonnoma IMKON jamoasi tomonidan tayyorlangan va platformaning maxsus
                imkoniyatlar bo'yicha joriy holatini iloji boricha aniq aks ettirishga qaratilgan.
                Platforma rivojlangani sari bayonnoma yangilab boriladi.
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
