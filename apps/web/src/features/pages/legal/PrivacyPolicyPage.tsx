/* LEGAL-REVIEW-REQUIRED */
/* Bu sahifa O'zbekiston litsenziyali huquqshunos tomonidan ko'rib chiqilishi kerak */
import { useTranslation } from 'react-i18next';
import { PageLayout, PageHeader, Breadcrumbs, FeedbackWidget, ShareButtons, LastUpdatedBadge, TableOfContents } from '../_shared';
import { AlertTriangle } from 'lucide-react';

export function PrivacyPolicyPage() {
  const { t } = useTranslation('pages');

  return (
    <PageLayout
      title="Maxfiylik siyosati"
      description="IMKON platformasi maxfiylik siyosati — shaxsiy ma'lumotlaringiz qanday yig'iladi, saqlanadi va himoyalanadi"
      relatedLinks={[
        { to: '/legal/terms', label: "Foydalanish shartlari" },
        { to: '/legal/cookies', label: "Cookie siyosati" },
        { to: '/legal/accessibility-statement', label: "Accessibility bayonnomasi" },
        { to: '/contact', label: "Bog'lanish" },
      ]}
    >
      <PageHeader
        title="Maxfiylik siyosati"
        subtitle={`O'zbekiston Respublikasining "Shaxsga doir ma'lumotlar to'g'risida"gi Qonuniga muvofiq`}
        gradient="blue"
      >
        <Breadcrumbs items={[
          { label: "Huquqiy", to: "/legal/privacy" },
          { label: "Maxfiylik siyosati" },
        ]} />
      </PageHeader>

      <section className="page-section">
        <div className="page-container page-container--legal">
          <div className="page-legal-layout">
            <aside>
              <TableOfContents />
            </aside>
            <div className="page-legal-content">
              {/* Plain language summary */}
              <div className="page-legal-summary">
                <p className="page-legal-summary__title">Sodda tilda</p>
                <p className="page-legal-summary__text">
                  IMKON sizning shaxsiy ma'lumotlaringizni juda ehtiyotkorlik bilan himoyalaydi.
                  Biz faqat platformani ishlashi uchun zarur bo'lgan ma'lumotlarni yig'amiz.
                  Tibbiy ma'lumotlaringiz alohida shifrlangan holda saqlanadi.
                  Biz hech qachon ma'lumotlaringizni reklama beruvchilarga sotmaymiz.
                  Siz istalgan vaqtda o'z ma'lumotlaringizni ko'rish, o'zgartirish yoki o'chirish huquqiga egasiz.
                </p>
              </div>

              <LastUpdatedBadge date="2026-yil 15-aprel" version="1.0" />

              <div className="page-disclaimer" style={{ marginTop: '20px' }}>
                <AlertTriangle size={20} className="page-disclaimer__icon" aria-hidden="true" />
                <span>
                  Bu hujjat hali huquqiy ekspertiza jarayonidan o'tmagan. Ishlab chiqarish muhitida nashr qilishdan oldin
                  O'zbekiston Respublikasi litsenziyali huquqshunosi tomonidan ko'rib chiqilishi shart.
                </span>
              </div>

              {/* Section 1 */}
              <h2 id="kirish">1. Kirish va qo'llanish doirasi</h2>
              <p>
                Ushbu Maxfiylik siyosati IMKON platformasi ("Platforma", "biz", "bizning") tomonidan
                foydalanuvchilarning ("siz", "sizning") shaxsiy ma'lumotlarini yig'ish, qayta ishlash,
                saqlash va himoyalash tartibini belgilaydi.
              </p>
              <p>
                Siyosat IMKON veb-sayti (imkon.uz), mobil ilovasi va barcha bog'liq xizmatlariga taalluqlidir.
                Platformadan foydalanish orqali siz ushbu siyosat shartlariga rozilik bildirasiz.
              </p>

              {/* Section 2 */}
              <h2 id="malumot-boshqaruvchisi">2. Ma'lumotlar boshqaruvchisi</h2>
              <p>
                Sizning shaxsiy ma'lumotlaringizning boshqaruvchisi:
              </p>
              <ul>
                <li><strong>Tashkilot:</strong> IMKON ijtimoiy platforma</li>
                <li><strong>Manzil:</strong> Buxoro shahri, O'zbekiston Respublikasi</li>
                <li><strong>Elektron pochta:</strong> privacy@imkon.uz</li>
                <li><strong>Telefon:</strong> +998 (XX) XXX-XX-XX</li>
              </ul>

              {/* Section 3 */}
              <h2 id="dpo">3. Ma'lumotlarni himoyalash bo'yicha mas'ul shaxs</h2>
              <p>
                Ma'lumotlarni himoyalash bo'yicha mas'ul shaxs bilan quyidagi manzil orqali bog'lanishingiz mumkin:
              </p>
              <ul>
                <li><strong>Elektron pochta:</strong> dpo@imkon.uz</li>
                <li><strong>Javob berish muddati:</strong> 5 ish kuni</li>
              </ul>

              {/* Section 4 */}
              <h2 id="qanday-malumotlar">4. Biz qanday ma'lumotlarni yig'amiz</h2>

              <h3 id="hisob-malumotlari">4.1. Hisob ma'lumotlari</h3>
              <p>
                Ro'yxatdan o'tish paytida biz quyidagi ma'lumotlarni yig'amiz:
              </p>
              <ul>
                <li>To'liq ism va familiya</li>
                <li>Elektron pochta manzili</li>
                <li>Telefon raqami</li>
                <li>Tug'ilgan sana</li>
                <li>Parol (xeshlangan holda)</li>
              </ul>

              <h3 id="profil-malumotlari">4.2. Profil ma'lumotlari</h3>
              <p>
                Platformadan to'liq foydalanish uchun siz quyidagi ma'lumotlarni ixtiyoriy ravishda kiritasiz:
              </p>
              <ul>
                <li>Nogironlik turi va guruhi</li>
                <li>Ta'lim darajasi</li>
                <li>Ish tajribasi va ko'nikmalari</li>
                <li>Qiziqishlari va afzalliklari</li>
                <li>Yordamchi texnologiya sozlamalari</li>
              </ul>

              <h3 id="tibbiy-malumotlar">4.3. Tibbiy ma'lumotlar (MAXSUS TOIFA)</h3>
              <p>
                Salomatlik moduli orqali siz quyidagi sezgir ma'lumotlarni yuklashingiz mumkin:
              </p>
              <ul>
                <li>VITEK hujjatlari</li>
                <li>Tibbiy ko'riklar bayonnomasi</li>
                <li>Davolanish tarixi</li>
                <li>Dori-darmonlar ro'yxati</li>
              </ul>
              <p>
                <strong>Bu ma'lumotlar alohida shifrlangan holda (AES-256) saqlanadi</strong> va ularga
                faqat ruxsat berilgan tibbiy mutaxassislar, sizning aniq roziligingiz bilan kirishi mumkin.
              </p>

              <h3 id="foydalanish-malumotlari">4.4. Foydalanish ma'lumotlari</h3>
              <ul>
                <li>Sahifa ko'rishlari va tugma bosishlar (PostHog analytics)</li>
                <li>Qurilma turi, operatsion tizim, brauzer versiyasi</li>
                <li>IP manzil (anonim ravishda)</li>
                <li>Kirish vaqti va sessiya davomiyligi</li>
              </ul>

              {/* Section 5 */}
              <h2 id="nima-uchun">5. Ma'lumotlarni nima uchun yig'amiz</h2>
              <p>Biz ma'lumotlaringizni quyidagi qonuniy asoslarga ko'ra qayta ishlaymiz:</p>
              <ul>
                <li><strong>Rozilik:</strong> Shaxsiy hisobingizni yaratish va boshqarish uchun</li>
                <li><strong>Shartnoma ijrosi:</strong> Siz so'ragan xizmatlarni ko'rsatish uchun (kurslar, ish qidirish, salomatlik xizmatlari)</li>
                <li><strong>Qonuniy majburiyat:</strong> O'zbekiston qonunchiligi talablari asosida</li>
                <li><strong>Qonuniy manfaat:</strong> Platformani takomillashtirish va xavfsizlikni ta'minlash uchun</li>
              </ul>

              {/* Section 6 */}
              <h2 id="qanday-foydalanamiz">6. Ma'lumotlardan qanday foydalanamiz</h2>
              <ul>
                <li>Shaxsingizni tasdiqlash va hisobingizni himoyalash</li>
                <li>AI yordamida kurs va ish tavsiyalari berish</li>
                <li>VITEK va tibbiy hujjatlarni tahlil qilish (faqat ruxsatingiz bilan)</li>
                <li>Xayriya kampaniyalari va volontyor dasturlarini tashkil qilish</li>
                <li>Texnik yordam va muammolarni hal qilish</li>
                <li>Platformani yaxshilash uchun anonim statistika yig'ish</li>
              </ul>

              {/* Section 7 */}
              <h2 id="tibbiy-himoya">7. Tibbiy ma'lumotlarning alohida himoyasi</h2>
              <p>Tibbiy ma'lumotlaringiz uchun qo'shimcha xavfsizlik choralari qo'llaniladi:</p>
              <ul>
                <li>AES-256 shifrlash (saqlash va uzatish paytida)</li>
                <li>Faqat ruxsat berilgan tibbiy xodimlar kirishi mumkin</li>
                <li>Har bir kirish qayd qilinadi (audit log)</li>
                <li>Alohida ma'lumotlar bazasida saqlanadi</li>
                <li>2 faktorli autentifikatsiya talab qilinadi</li>
              </ul>

              {/* Section 8 */}
              <h2 id="malumot-ulashish">8. Ma'lumotlarni kim bilan ulashamiz</h2>
              <p>Biz sizning ma'lumotlaringizni quyidagi holatlarda ulashishimiz mumkin:</p>
              <ul>
                <li><strong>Xizmat ko'rsatuvchilar:</strong> Supabase (ma'lumotlar bazasi), PostHog (analitika), Sentry (xatolar monitoringi)</li>
                <li><strong>AI xizmat ko'rsatuvchilar:</strong> Grok, Anthropic, OpenAI — faqat anonim ma'lumotlar bilan</li>
                <li><strong>Shifokorlar:</strong> Faqat sizning aniq roziligingiz bilan</li>
                <li><strong>Huquqni muhofaza qilish organlari:</strong> Faqat qonunda belgilangan hollarda</li>
              </ul>
              <p>
                <strong>Biz hech qachon ma'lumotlaringizni reklama beruvchilarga yoki uchinchi tomonlarga sotmaymiz.</strong>
              </p>

              {/* Section 9 */}
              <h2 id="xalqaro-uzatish">9. Xalqaro ma'lumot uzatish</h2>
              <p>
                Sizning ma'lumotlaringiz Yevropa Ittifoqidagi (EU) serverlarda saqlanadi.
                Bu biz tanlagan Supabase xizmat ko'rsatuvchisi serverlarining joylashishi bilan bog'liq.
                EU ma'lumotlarni himoyalash bo'yicha dunyodagi eng qat'iy standartlarga ega
                (GDPR). Shuningdek, O'zbekiston Respublikasining "Shaxsga doir ma'lumotlar to'g'risida"gi
                Qonuniga to'liq rioya qilinadi.
              </p>

              {/* Section 10 */}
              <h2 id="huquqlaringiz">10. Sizning huquqlaringiz</h2>
              <p>O'zbekiston qonunchiligi asosida siz quyidagi huquqlarga egasiz:</p>
              <ul>
                <li><strong>Kirish huquqi:</strong> Biz haqingizda qanday ma'lumotlar saqlanayotganini bilish</li>
                <li><strong>Tuzatish huquqi:</strong> Noto'g'ri ma'lumotlarni tuzattirishni so'rash</li>
                <li><strong>O'chirish huquqi:</strong> Ma'lumotlaringizni o'chirilishini so'rash ("unutilish huquqi")</li>
                <li><strong>Ko'chirish huquqi:</strong> Ma'lumotlaringizni boshqa tizimga ko'chirish</li>
                <li><strong>E'tiroz huquqi:</strong> Ma'lumotlaringizning qayta ishlanishiga e'tiroz bildirish</li>
                <li><strong>Rozilikni qaytarib olish:</strong> Istalgan vaqtda berilgan rozilikni qaytarib olish</li>
              </ul>

              {/* Section 11 */}
              <h2 id="huquqlarni-amalga-oshirish">11. Huquqlaringizni qanday amalga oshirish</h2>
              <p>Yuqoridagi huquqlaringizni amalga oshirish uchun:</p>
              <ol>
                <li>Profil sozlamalariga o'ting</li>
                <li>"Ma'lumotlar maxfiyligi" bo'limini tanlang</li>
                <li>Kerakli amalni tanlang (ko'rish, o'chirish, yuklab olish)</li>
                <li>Yoki privacy@imkon.uz ga yozing</li>
              </ol>
              <p>Biz so'rovingizga 15 ish kuni ichida javob beramiz.</p>

              {/* Section 12 */}
              <h2 id="saqlash-muddati">12. Ma'lumotlarni saqlash muddatlari</h2>
              <ul>
                <li><strong>Hisob ma'lumotlari:</strong> Hisob faol bo'lgan muddat + 1 yil</li>
                <li><strong>Tibbiy ma'lumotlar:</strong> 10 yil (qonun talabiga binoan)</li>
                <li><strong>Analitika ma'lumotlari:</strong> 2 yil (anonim holda)</li>
                <li><strong>Yordam murojaat tarixi:</strong> 3 yil</li>
                <li><strong>Audit loglar:</strong> 5 yil</li>
              </ul>

              {/* Section 13 */}
              <h2 id="xavfsizlik">13. Xavfsizlik choralari</h2>
              <ul>
                <li>AES-256 shifrlash (data at rest va data in transit)</li>
                <li>Row Level Security (RLS) — har bir foydalanuvchi faqat o'z ma'lumotlariga kira oladi</li>
                <li>Muntazam xavfsizlik tekshiruvlari</li>
                <li>OWASP standartlariga rioya</li>
                <li>2FA (ikki faktorli autentifikatsiya)</li>
                <li>IP rate limiting va DDoS himoyasi</li>
              </ul>

              {/* Section 14 */}
              <h2 id="bolalar">14. Bolalar ma'lumotlari</h2>
              <p>
                18 yoshdan kichik foydalanuvchilar ota-ona yoki vasiy roziligisiz
                ro'yxatdan o'ta olmaydi. Ota-onalar vasiy sifatida bola nomidan hisob
                ochishi va boshqarishi mumkin.
              </p>

              {/* Section 15 */}
              <h2 id="cookie">15. Cookie va kuzatuv</h2>
              <p>
                Cookie fayllari haqida batafsil ma'lumot olish uchun <a href="/legal/cookies">Cookie siyosati</a> sahifasini ko'ring.
              </p>

              {/* Section 16 */}
              <h2 id="ozgarishlar">16. Siyosatdagi o'zgarishlar</h2>
              <p>
                Biz ushbu siyosatni vaqti-vaqti bilan yangilashimiz mumkin. Muhim o'zgarishlar
                haqida sizga elektron pochta yoki platforma ichidagi bildirishnoma orqali xabar beramiz.
                Siyosatning yangilangan versiyasi har doim ushbu sahifada joylashtiriladi.
              </p>

              {/* Section 17 */}
              <h2 id="aloqa">17. Bog'lanish ma'lumotlari</h2>
              <ul>
                <li><strong>Maxfiylik masalalari:</strong> privacy@imkon.uz</li>
                <li><strong>Ma'lumotlarni himoyalash:</strong> dpo@imkon.uz</li>
                <li><strong>Umumiy savollar:</strong> salom@imkon.uz</li>
                <li><strong>Telefon:</strong> +998 (XX) XXX-XX-XX</li>
              </ul>

              {/* Section 18 */}
              <h2 id="qonun">18. Amal qiluvchi qonun va yurisdiktsiya</h2>
              <p>
                Ushbu Maxfiylik siyosati O'zbekiston Respublikasi qonunchiligiga muvofiq tartibga solinadi.
                Nizolar O'zbekiston Respublikasi sudlarida hal qilinadi. Ish yuritish tili — o'zbek tili.
              </p>

              <div style={{ marginTop: '3rem' }}>
                <ShareButtons />
              </div>

              <div style={{ marginTop: '2rem' }}>
                <FeedbackWidget pagePath="/legal/privacy" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageLayout>
  );
}
