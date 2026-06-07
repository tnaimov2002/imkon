import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { PageLayout, PageHeader, Breadcrumbs, FeedbackWidget, AccordionGroup } from '../_shared';
import { Building2, GraduationCap, HeartPulse, Landmark, Globe, Wrench, Handshake, Send, CheckCircle } from 'lucide-react';
import { Input, Textarea, Select, Button } from '@/components/ui';
import { partnershipSchema, submitPartnership, type PartnershipInput } from '../pagesApi';

const PARTNERSHIP_TYPE_OPTIONS = [
  { value: '', label: 'Hamkorlik turini tanlang' },
  { value: 'employer', label: "Ish beruvchi" },
  { value: 'education', label: "Ta'lim" },
  { value: 'medical', label: "Tibbiy" },
  { value: 'government', label: "Davlat organi" },
  { value: 'international', label: "Xalqaro tashkilot" },
  { value: 'technology', label: "Texnologiya" },
  { value: 'ngo', label: "NNT / Fuqarolik jamiyati" },
];

const PARTNERSHIP_TYPES = [
  { icon: Building2, title: "Ish beruvchi hamkor", desc: "Nogironligi bo'lgan shaxslarni ishga yollash va ish joylarini moslashtirish bo'yicha hamkorlik", benefits: ["Soliq imtiyozlari", "CSR hisoboti", "Malakali kadrlar"] },
  { icon: GraduationCap, title: "Ta'lim hamkori", desc: "Kurslar va sertifikat dasturlari taqdim etish, o'quv materiallar yaratish", benefits: ["O'quvchilar bazasi", "Inklyuziv ta'lim tajribasi", "Davlat grantlari"] },
  { icon: HeartPulse, title: "Tibbiy hamkor", desc: "Telemeditsina xizmatlari, shifokor maslahatnomalari va reabilitatsiya dasturlari", benefits: ["Keng auditoriya", "Raqamli tibbiyot tajribasi", "Ijtimoiy ta'sir"] },
  { icon: Landmark, title: "Davlat organi", desc: "Ma'lumotlar almashish, qonunchilik takomillashtiruvi va moliyaviy qo'llab-quvvatlash", benefits: ["Analitik hisobotlar", "Dastur samaradorligi", "Ijtimoiy ko'rsatkichlar"] },
  { icon: Globe, title: "Xalqaro tashkilot", desc: "Grantlar, texnik yordam va xalqaro tajriba almashish", benefits: ["Mahalliy ta'sir", "Raqamli inklyuziya", "SDG hissa"] },
  { icon: Wrench, title: "Texnologiya hamkori", desc: "API integratsiya, yordamchi texnologiyalar va texnik infratuzilma", benefits: ["API kirish", "Co-branding", "Beta testing"] },
  { icon: Handshake, title: "NNT/Fuqarolik jamiyati", desc: "Jamiyat tadbirlari, advokasi va nogironligi bo'lgan shaxslar huquqlarini himoyalash", benefits: ["Platforma resurslari", "Ma'lumotlar", "Tarmoq kengayishi"] },
];

const FAQ_ITEMS = [
  { question: "Hamkorlik bepulmi?", answer: "Ha, IMKON bilan hamkorlik to'lovi yo'q. Biz faqat real qiymat va o'zaro manfaat asosida ishlaymiz." },
  { question: "Hamkorlik necha vaqt davom etadi?", answer: "Odatda 1 yillik shartnoma tuziladi, lekin loyiha asosida qisqa muddatli hamkorlik ham mumkin." },
  { question: "Qanday ma'lumotlar ulashiladi?", answer: "Faqat anonim va jamlangan statistika. Shaxsiy foydalanuvchi ma'lumotlari hech qachon ulashilmaydi." },
  { question: "Kichik biznes ham hamkor bo'lishi mumkinmi?", answer: "Albatta! Hatto 1 nafar ish beruvchi ham platforma orqali vakansiya joylashtirishi va nogironligi bo'lgan kadrlarni topishi mumkin." },
];

export function PartnershipPage() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm<PartnershipInput>({
    resolver: zodResolver(partnershipSchema),
    defaultValues: {
      organization_name: '',
      partnership_type: '',
      contact_name: '',
      contact_email: '',
      contact_phone: '',
      message: '',
    },
  });

  async function onSubmit(values: PartnershipInput) {
    const res = await submitPartnership(values);
    if (res.error) {
      toast.error("Ariza yuborilmadi. Iltimos, qayta urinib ko'ring.");
      throw new Error(res.error);
    }
    toast.success("Hamkorlik arizangiz yuborildi.");
  }

  return (
    <PageLayout
      title="Hamkorlik"
      description="IMKON bilan hamkorlik — birga ko'proq inson uchun imkoniyatlar yarataymiz"
      relatedLinks={[
        { to: '/about', label: "Biz haqimizda" },
        { to: '/careers', label: "Karyera" },
        { to: '/press', label: "Matbuot" },
      ]}
    >
      <PageHeader
        title="Hamkorlik"
        subtitle="Birga — ko'proq inson uchun imkoniyat. IMKON bilan hamkorlik turlari va ariza topshirish"
        gradient="green"
      >
        <Breadcrumbs items={[
          { label: "Tashkilot", to: "/about" },
          { label: "Hamkorlik" },
        ]} />
      </PageHeader>

      {/* Partnership Types */}
      <section className="page-section" aria-labelledby="types-heading">
        <div className="page-container">
          <h2 id="types-heading" className="page-section__heading">Hamkorlik turlari</h2>
          <p className="page-section__sub">
            IMKON 7 xil hamkorlik modelini taklif etadi — har biri o'zaro manfaat asosida qurilgan
          </p>
          <div className="page-feature-grid">
            {PARTNERSHIP_TYPES.map(({ icon: Icon, title, desc, benefits }) => (
              <div key={title} className="page-feature-card">
                <div className="page-feature-card__icon" style={{ background: 'var(--page-bg-accent)' }}>
                  <Icon size={22} style={{ color: 'var(--page-primary)' }} aria-hidden="true" />
                </div>
                <h3 className="page-feature-card__title">{title}</h3>
                <p className="page-feature-card__desc">{desc}</p>
                <ul style={{ marginTop: '12px', padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {benefits.map((b) => (
                    <li key={b} style={{ fontSize: '0.8125rem', color: 'var(--page-primary)', fontWeight: 500 }}>✓ {b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="page-section page-section--muted" aria-labelledby="process-heading">
        <div className="page-container">
          <h2 id="process-heading" className="page-section__heading">Hamkorlik jarayoni</h2>
          <div className="page-steps">
            {[
              { num: '1', title: "Ariza topshiring", desc: "Quyidagi formani to'ldirib, hamkorlik turingizni tanlang" },
              { num: '2', title: "Ko'rib chiqish", desc: "Jamoamiz 5 ish kuni ichida ariza bilan tanishadi" },
              { num: '3', title: "Suhbat", desc: "Hamkorlik shartlarini muhokama qilish uchun online suhbat" },
              { num: '4', title: "Shartnoma", desc: "Shartnoma tuziladi va texnik integratsiya boshlanadi" },
            ].map(({ num, title, desc }) => (
              <div key={num} className="page-step">
                <div className="page-step__number">{num}</div>
                <h3 className="page-step__title">{title}</h3>
                <p className="page-step__desc">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Application Form */}
      <section className="page-section" aria-labelledby="form-heading">
        <div className="page-container page-container--narrow">
          <h2 id="form-heading" className="page-section__heading">Hamkorlik arizasi</h2>

          {isSubmitSuccessful ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem' }} role="status" aria-live="polite">
              <CheckCircle size={48} style={{ color: 'var(--page-success)', margin: '0 auto 16px' }} aria-hidden="true" />
              <h3 style={{ fontFamily: 'var(--page-font-heading)', fontSize: '1.25rem', fontWeight: 700, margin: '0 0 8px' }}>
                Ariza qabul qilindi!
              </h3>
              <p style={{ color: 'var(--page-fg-muted)' }}>
                Jamoamiz 5 ish kuni ichida siz bilan bog'lanadi. Rahmat!
              </p>
            </div>
          ) : (
            <form className="page-form" onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="page-form__row page-form__row--2col">
                <div className="page-form__field">
                  <Input
                    id="partner-org"
                    label="Tashkilot nomi"
                    required
                    placeholder="Tashkilot nomini kiriting"
                    autoComplete="organization"
                    error={errors.organization_name ? "Tashkilot nomini kiriting (kamida 2 belgi)" : undefined}
                    {...register('organization_name')}
                  />
                </div>
                <div className="page-form__field">
                  <Select
                    id="partner-type"
                    label="Hamkorlik turi"
                    required
                    options={PARTNERSHIP_TYPE_OPTIONS}
                    error={errors.partnership_type ? "Hamkorlik turini tanlang" : undefined}
                    {...register('partnership_type')}
                  />
                </div>
              </div>
              <div className="page-form__row page-form__row--2col">
                <div className="page-form__field">
                  <Input
                    id="partner-name"
                    label="Aloqa shaxsi"
                    required
                    placeholder="To'liq ism"
                    autoComplete="name"
                    error={errors.contact_name ? "Aloqa shaxsini kiriting (kamida 2 belgi)" : undefined}
                    {...register('contact_name')}
                  />
                </div>
                <div className="page-form__field">
                  <Input
                    id="partner-email"
                    label="Email"
                    type="email"
                    required
                    placeholder="email@tashkilot.uz"
                    autoComplete="email"
                    error={errors.contact_email ? "To'g'ri email manzil kiriting" : undefined}
                    {...register('contact_email')}
                  />
                </div>
              </div>
              <div className="page-form__field">
                <Input
                  id="partner-phone"
                  label="Telefon"
                  type="tel"
                  placeholder="+998 XX XXX XX XX"
                  autoComplete="tel"
                  error={errors.contact_phone ? "Telefon raqami juda uzun" : undefined}
                  {...register('contact_phone')}
                />
              </div>
              <div className="page-form__field">
                <Textarea
                  id="partner-message"
                  label="Qo'shimcha ma'lumot"
                  rows={4}
                  placeholder="Hamkorlik haqidagi taklifingiz haqida qisqacha yozing"
                  error={errors.message ? "Matn juda uzun" : undefined}
                  {...register('message')}
                />
              </div>
              <Button type="submit" isLoading={isSubmitting} style={{ alignSelf: 'flex-start' }}>
                {!isSubmitting && <Send size={16} aria-hidden="true" />}
                {isSubmitting ? "Yuborilmoqda..." : "Ariza yuborish"}
              </Button>
            </form>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section className="page-section page-section--muted" aria-labelledby="faq-heading">
        <div className="page-container page-container--narrow">
          <h2 id="faq-heading" className="page-section__heading">Ko'p so'raladigan savollar</h2>
          <AccordionGroup items={FAQ_ITEMS} />
        </div>
      </section>

      <div className="page-container page-container--narrow" style={{ paddingBlock: '2rem' }}>
        <FeedbackWidget pagePath="/partnership" />
      </div>
    </PageLayout>
  );
}
