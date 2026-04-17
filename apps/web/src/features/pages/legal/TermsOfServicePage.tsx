/* LEGAL-REVIEW-REQUIRED */
import { PageLayout, PageHeader, Breadcrumbs, FeedbackWidget, ShareButtons, LastUpdatedBadge, TableOfContents } from '../_shared';
import { AlertTriangle } from 'lucide-react';

export function TermsOfServicePage() {
  return (
    <PageLayout
      title="Foydalanish shartlari"
      description="IMKON platformasidan foydalanish shartlari va qoidalari"
      relatedLinks={[
        { to: '/legal/privacy', label: "Maxfiylik siyosati" },
        { to: '/legal/cookies', label: "Cookie siyosati" },
        { to: '/legal/accessibility-statement', label: "Accessibility bayonnomasi" },
        { to: '/faq', label: "Ko'p so'raladigan savollar" },
      ]}
    >
      <PageHeader
        title="Foydalanish shartlari"
        subtitle="IMKON platformasidan foydalanish uchun umumiy qoidalar va shartlar"
        gradient="gray"
      >
        <Breadcrumbs items={[
          { label: "Huquqiy", to: "/legal/privacy" },
          { label: "Foydalanish shartlari" },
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
                  IMKON — nogironligi bo'lgan shaxslar uchun bepul platforma. Ro'yxatdan o'tish orqali siz
                  ta'lim, ish, salomatlik va ijtimoiy xizmatlardan foydalana olasiz. AI tahlillari maslahat
                  xarakterida bo'lib, shifokor yoki huquqshunos maslahatini almashtirmaydi. Xayriya mablag'lari
                  shaffof boshqariladi. Siz istalgan vaqtda hisobingizni o'chirishingiz mumkin.
                </p>
              </div>

              <LastUpdatedBadge date="2026-yil 15-aprel" version="1.0" />

              <div className="page-disclaimer" style={{ marginTop: '20px' }}>
                <AlertTriangle size={20} className="page-disclaimer__icon" aria-hidden="true" />
                <span>
                  Bu hujjat huquqiy ekspertiza jarayonidan o'tmagan. Ishlab chiqarish muhitida nashr qilishdan oldin
                  O'zbekiston Respublikasi litsenziyali huquqshunosi tomonidan ko'rib chiqilishi shart.
                </span>
              </div>

              <h2 id="qabul-qilish">1. Shartlarni qabul qilish</h2>
              <p>
                IMKON platformasiga ro'yxatdan o'tish yoki undan foydalanish orqali siz ushbu Foydalanish shartlarini
                to'liq qabul qilasiz. Agar siz shartlarga rozi bo'lmasangiz, iltimos platformadan foydalanmang.
              </p>

              <h2 id="huquqiy-layoqat">2. Ro'yxatdan o'tish huquqi</h2>
              <p>Platformadan foydalanish uchun siz:</p>
              <ul>
                <li>18 yoshdan katta bo'lishingiz yoki vasiy orqali ro'yxatdan o'tishingiz kerak</li>
                <li>O'zbekiston Respublikasi fuqarosi yoki qonuniy rezidenti bo'lishingiz kerak</li>
                <li>Haqiqiy va to'g'ri ma'lumotlarni taqdim qilishingiz kerak</li>
              </ul>

              <h2 id="hisob-javobgarligi">3. Hisob va javobgarlik</h2>
              <p>
                Siz hisobingiz xavfsizligi uchun javobgarsiz. Parolingizni boshqalar bilan bo'lishmang.
                Hisobingiz orqali amalga oshirilgan barcha harakatlar uchun siz javobgar bo'lasiz.
                Ruxsatsiz kirishni sezganingizda darhol bizga xabar bering.
              </p>

              <h2 id="foydalanuvchi-majburiyatlari">4. Foydalanuvchi majburiyatlari va taqiqlar</h2>
              <p>Platformadan foydalanishda quyidagilar taqiqlanadi:</p>
              <ul>
                <li>Soxta ma'lumot berish yoki boshqalarning shaxsini o'zlashtirishga urinish</li>
                <li>Platformani buzish yoki xavfli dasturlar tarqatish</li>
                <li>Boshqa foydalanuvchilarni kamsitish, tahdid qilish yoki ta'qib qilish</li>
                <li>Tijorat maqsadlarida ruxsatsiz foydalanish</li>
                <li>Qonunga zid kontent joylashtirish</li>
                <li>Xayriya mablag'larini noto'g'ri maqsadlarda ishlatish</li>
              </ul>

              <h2 id="kontent-egaligi">5. Kontent egaligi</h2>
              <p>
                Siz yuklagan kontent (CV, hujjatlar, sharhlar) sizning mulkingiz bo'lib qoladi.
                IMKON'ga platformada ko'rsatish va xizmat ko'rsatish uchun cheklangan litsenziya berasiz.
                Hisobingizni o'chirsangiz, kontentingiz ham o'chiriladi (qonun talab qiladigan holatlar bundan mustasno).
              </p>

              <h2 id="intellektual-mulk">6. Intellektual mulk</h2>
              <p>
                IMKON platformasi, dizayni, logotipi, kodi va kontenti O'zbekiston Respublikasi
                mualliflik huquqi qonunlari bilan himoyalangan. Platformani ruxsatsiz nusxalash,
                tarqatish yoki o'zgartirish taqiqlanadi.
              </p>

              <h2 id="hamjamiyat-qoidalari">7. Hamjamiyat qoidalari</h2>
              <p>
                IMKON hamjamiyatida har bir inson qadrlanadi. Iltimos, boshqa foydalanuvchilarga
                hurmat bilan munosabatda bo'ling. Nogironlik haqida noadekavat sharhlar, kamsituvchi
                so'zlar yoki stereotiplar qat'iyan taqiqlanadi.
              </p>

              <h2 id="ai-ogohlantirish">8. AI tomonidan yaratilgan kontent haqida ogohlantirish</h2>
              <p>
                IMKON sun'iy intellekt texnologiyalaridan foydalanadi. AI tomonidan berilgan tavsiyalar,
                tahlillar va javoblar <strong>maslahat xarakterida</strong> bo'lib, quyidagi cheklovlarga ega:
              </p>
              <ul>
                <li>AI javoblari 100% aniq bo'lmasligi mumkin</li>
                <li>AI tibbiy yoki huquqiy diagnoz qo'ya olmaydi</li>
                <li>Muhim qarorlar uchun doimo mutaxassis maslahatini oling</li>
              </ul>

              <h2 id="tibbiy-ogohlantirish">9. Tibbiy xizmatlar haqida ogohlantirish</h2>
              <div className="page-disclaimer page-disclaimer--danger" style={{ marginBottom: '16px' }}>
                <AlertTriangle size={20} className="page-disclaimer__icon" aria-hidden="true" />
                <div>
                  <strong>MUHIM:</strong> IMKON tibbiy maslahat bermaydi. AI tahlillari dastlabki xarakterda
                  bo'lib, litsenziyali shifokor maslahatini hech qachon almashtirmaydi.
                  Favqulodda holatda darhol <strong>103</strong> raqamiga qo'ng'iroq qiling.
                  Ruhiy sog'liq bo'yicha: <strong>1187</strong>.
                </div>
              </div>

              <h2 id="moliyaviy-operatsiyalar">10. Moliyaviy operatsiyalar</h2>
              <p>
                Platforma orqali xayriya kampaniyalari va pul o'tkazmalari amalga oshirilishi mumkin.
                IMKON barcha mablag'larning shaffof boshqarilishini ta'minlaydi. Har bir kampaniya uchun
                moliyaviy hisobot nashr qilinadi. IMKON operatsiya to'lovlaridan komissiya olmaydi.
              </p>

              <h2 id="uchinchi-tomon">11. Uchinchi tomon xizmatlari</h2>
              <p>
                Platforma uchinchi tomon xizmatlaridan foydalanadi (Supabase, PostHog, AI provayderlar).
                Bu xizmatlarning o'z maxfiylik siyosatlari mavjud. IMKON bu xizmatlarning ishonchliligi
                va xavfsizligi uchun oqilona darajada javobgardir.
              </p>

              <h2 id="javobgarlik-cheklovi">12. Javobgarlik cheklovi</h2>
              <p>
                IMKON platformasi holati bo'yicha ("as is") taqdim etiladi. Biz platformaning uzluksiz
                va xatosiz ishlashini kafolatlay olmaymiz. IMKON:
              </p>
              <ul>
                <li>AI tahlillarining noto'g'riligidan kelib chiqadigan zarar uchun javobgar emas</li>
                <li>Foydalanuvchilar o'rtasidagi nizolar uchun javobgar emas</li>
                <li>Uchinchi tomon xizmatlaridagi uzilishlar uchun javobgar emas</li>
                <li>Qonunda texnik nosozliklar tufayli etkazilgan to'g'ridan-to'g'ri zarar uchun javobgarlik O'zbekiston qonunchiligi doirasida cheklanadi</li>
              </ul>

              <h2 id="zarar-qoplash">13. Zarar qoplash</h2>
              <p>
                Siz platforma qoidalarini buzish natijasida IMKON'ga yetkazilgan zarar uchun
                tovon to'lashga rozilik bildirasiz.
              </p>

              <h2 id="hisobni-toxtatish">14. Hisobni to'xtatish</h2>
              <p>
                Siz istalgan vaqtda hisobingizni o'chirishingiz mumkin. IMKON quyidagi hollarda
                hisobingizni to'xtatishi yoki o'chirishi mumkin:
              </p>
              <ul>
                <li>Shartlarni buzganingizda</li>
                <li>Firibgarlik yoki noqonuniy faoliyat aniqlanganda</li>
                <li>Boshqa foydalanuvchilar xavfsizligiga tahdid mavjud bo'lganda</li>
              </ul>

              <h2 id="nizolarni-hal-qilish">15. Nizolarni hal qilish</h2>
              <p>Nizo yuzaga kelganda:</p>
              <ol>
                <li>Birinchi bosqich: Norasmiy muloqot orqali hal qilish (salom@imkon.uz)</li>
                <li>Ikkinchi bosqich: O'zbekiston Respublikasi sudlarida hal qilish</li>
              </ol>
              <p>Ish yuritish tili — o'zbek tili.</p>

              <h2 id="shartlar-ozgarishi">16. Shartlarning o'zgarishi</h2>
              <p>
                IMKON ushbu shartlarni istalgan vaqtda yangilash huquqini saqlab qoladi.
                Muhim o'zgarishlar haqida kamida 30 kun oldin xabardor qilamiz.
                O'zgarishlardan keyin platformadan foydalanishni davom ettirsangiz,
                yangi shartlarni qabul qilgan hisoblanasiz.
              </p>

              <h2 id="ajralish">17. Ajralish qoidasi</h2>
              <p>
                Agar ushbu shartlarning biror qismi noqonuniy yoki amalda emas deb topilsa,
                qolgan qismlari o'z kuchida qoladi.
              </p>

              <h2 id="toliq-kelishuv">18. To'liq kelishuv</h2>
              <p>
                Ushbu Foydalanish shartlari, Maxfiylik siyosati va Cookie siyosati birgalikda
                siz va IMKON o'rtasidagi to'liq kelishuvni tashkil qiladi.
              </p>

              <h2 id="aloqa-terms">19. Bog'lanish</h2>
              <ul>
                <li><strong>Umumiy savollar:</strong> salom@imkon.uz</li>
                <li><strong>Huquqiy masalalar:</strong> legal@imkon.uz</li>
                <li><strong>Telefon:</strong> +998 (XX) XXX-XX-XX</li>
              </ul>

              <div style={{ marginTop: '3rem' }}>
                <ShareButtons />
              </div>
              <div style={{ marginTop: '2rem' }}>
                <FeedbackWidget pagePath="/legal/terms" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageLayout>
  );
}
