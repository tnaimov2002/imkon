import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { PageLayout, PageHeader, Breadcrumbs, FeedbackWidget, DeveloperContactCard } from '../_shared';
import { Mail, Phone, MapPin, Clock, Send, CheckCircle } from 'lucide-react';
import { Input, Textarea, Select, Button } from '@/components/ui';
import { contactSchema, submitContact, type ContactInput } from '../pagesApi';

const CONTACT_CHANNELS = [
  { icon: Mail, title: "Email", value: "tnaimov2002@gmail.com", sub: "Javob: 1 ish kuni", href: "mailto:tnaimov2002@gmail.com", ariaLabel: "Email yuborish: tnaimov2002@gmail.com", external: false },
  { icon: Phone, title: "Telefon", value: "+998 90 412 50 00", sub: "Dush-Jum: 9:00–18:00", href: "tel:+998904125000", ariaLabel: "Qo'ng'iroq qilish: +998 90 412 50 00", external: false },
  { icon: Send, title: "Telegram", value: "@Tolqinjon_naimov", sub: "Javob: 2 soat", href: "https://t.me/Tolqinjon_naimov", ariaLabel: "Telegramda yozish: @Tolqinjon_naimov", external: true },
  { icon: MapPin, title: "Manzil", value: "Buxoro shahri, O'zbekiston", sub: "Qabul: oldindan kelishilgan holda", href: undefined, ariaLabel: undefined, external: false },
];

const TOPIC_OPTIONS = [
  { value: '', label: "Mavzuni tanlang" },
  { value: 'technical', label: "Texnik muammo" },
  { value: 'account', label: "Hisob bilan bog'liq" },
  { value: 'education', label: "Ta'lim moduli" },
  { value: 'employment', label: "Ish moduli" },
  { value: 'health', label: "Salomatlik moduli" },
  { value: 'social', label: "Ijtimoiy yordam" },
  { value: 'accessibility', label: "Maxsus imkoniyatlar" },
  { value: 'partnership', label: "Hamkorlik" },
  { value: 'press', label: "Matbuot" },
  { value: 'legal', label: "Huquqiy savol" },
  { value: 'feedback', label: "Fikr-mulohaza" },
  { value: 'other', label: "Boshqa" },
];

const LANGUAGE_OPTIONS = [
  { value: 'uz', label: "O'zbekcha (lotin)" },
  { value: 'uz-cyrl', label: "Ўзбекча (кирилл)" },
  { value: 'ru', label: "Русский" },
  { value: 'en', label: "English" },
];

export function ContactPage() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      topic: '',
      message: '',
      language: 'uz',
      needs_sign_language: false,
    },
  });

  async function onSubmit(values: ContactInput) {
    const res = await submitContact(values);
    if (res.error) {
      // Honest failure — keep the form, surface a real, retryable error.
      toast.error("Xabar yuborilmadi. Iltimos, qayta urinib ko'ring yoki to'g'ridan-to'g'ri email orqali murojaat qiling.");
      throw new Error(res.error); // prevents isSubmitSuccessful from flipping true
    }
    toast.success("Xabaringiz yuborildi.");
  }

  return (
    <PageLayout
      title="Bog'lanish"
      description="IMKON jamoasi bilan bog'laning — savollar, takliflar va texnik yordam"
      showContactCTA={false}
      relatedLinks={[
        { to: '/help', label: "Yordam markazi" },
        { to: '/faq', label: "Ko'p so'raladigan savollar" },
        { to: '/legal-aid', label: "Yuridik maslahat" },
      ]}
    >
      <PageHeader
        title="Bog'lanish"
        subtitle="Savollar, takliflar yoki texnik muammolar — biz doimo javob beramiz"
        gradient="blue"
      >
        <Breadcrumbs items={[{ label: "Bog'lanish" }]} />
      </PageHeader>

      {/* Contact channels */}
      <section className="page-section" aria-label="Aloqa kanallari">
        <div className="page-container">
          <div className="page-feature-grid page-feature-grid--4col">
            {CONTACT_CHANNELS.map(({ icon: Icon, title, value, sub, href, ariaLabel, external }) => (
              <div key={title} className="page-feature-card" style={{ textAlign: 'center' }}>
                <div className="page-feature-card__icon" style={{ background: 'var(--page-bg-accent)', margin: '0 auto 12px' }}>
                  <Icon size={22} style={{ color: 'var(--page-primary)' }} aria-hidden="true" />
                </div>
                <h3 className="page-feature-card__title">{title}</h3>
                {href ? (
                  <a
                    href={href}
                    aria-label={ariaLabel}
                    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    style={{ color: 'var(--page-primary)', fontWeight: 500, textDecoration: 'none', fontSize: '0.9375rem' }}
                  >
                    {value}{external ? <span className="sr-only"> (yangi oynada ochiladi)</span> : null}
                  </a>
                ) : (
                  <p style={{ color: 'var(--page-fg)', fontWeight: 500, margin: 0, fontSize: '0.9375rem' }}>{value}</p>
                )}
                <p style={{ color: 'var(--page-fg-subtle)', fontSize: '0.8125rem', margin: '4px 0 0' }}>{sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SLA */}
      <section className="page-section page-section--muted" aria-label="Javob vaqtlari">
        <div className="page-container page-container--narrow">
          <h2 className="page-section__heading">Javob muddatlari</h2>
          <div className="page-stats-row">
            <div className="page-stat">
              <Clock size={24} style={{ color: 'var(--page-primary)', margin: '0 auto 8px' }} aria-hidden="true" />
              <span className="page-stat__value" style={{ fontSize: '1.5rem' }}>2 soat</span>
              <span className="page-stat__label">Telegram'da</span>
            </div>
            <div className="page-stat">
              <Clock size={24} style={{ color: 'var(--page-primary)', margin: '0 auto 8px' }} aria-hidden="true" />
              <span className="page-stat__value" style={{ fontSize: '1.5rem' }}>1 ish kuni</span>
              <span className="page-stat__label">Email'da</span>
            </div>
            <div className="page-stat">
              <Clock size={24} style={{ color: 'var(--page-primary)', margin: '0 auto 8px' }} aria-hidden="true" />
              <span className="page-stat__value" style={{ fontSize: '1.5rem' }}>Darhol</span>
              <span className="page-stat__label">Telefonda (ish vaqtida)</span>
            </div>
            <div className="page-stat">
              <Clock size={24} style={{ color: 'var(--page-primary)', margin: '0 auto 8px' }} aria-hidden="true" />
              <span className="page-stat__value" style={{ fontSize: '1.5rem' }}>5 ish kuni</span>
              <span className="page-stat__label">Maxsus imkoniyat muammolari</span>
            </div>
          </div>
        </div>
      </section>

      {/* Contact form */}
      <section className="page-section" aria-labelledby="form-heading">
        <div className="page-container page-container--narrow">
          <h2 id="form-heading" className="page-section__heading">Xabar yuboring</h2>

          {isSubmitSuccessful ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem' }} role="status" aria-live="polite">
              <CheckCircle size={48} style={{ color: 'var(--page-success)', margin: '0 auto 16px' }} aria-hidden="true" />
              <h3 style={{ fontFamily: 'var(--page-font-heading)', fontSize: '1.25rem', fontWeight: 700, margin: '0 0 8px' }}>
                Xabaringiz qabul qilindi!
              </h3>
              <p style={{ color: 'var(--page-fg-muted)' }}>
                Tanlagan kanalingiz orqali tez orada javob beramiz. Rahmat!
              </p>
            </div>
          ) : (
            <form className="page-form" onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="page-form__row page-form__row--2col">
                <div className="page-form__field">
                  <Input
                    id="contact-name"
                    label="Ismingiz"
                    required
                    placeholder="To'liq ismingiz"
                    autoComplete="name"
                    error={errors.name ? "Ismingizni kiriting (kamida 2 belgi)" : undefined}
                    {...register('name')}
                  />
                </div>
                <div className="page-form__field">
                  <Input
                    id="contact-email"
                    label="Email"
                    type="email"
                    required
                    placeholder="email@misol.uz"
                    autoComplete="email"
                    error={errors.email ? "To'g'ri email manzil kiriting" : undefined}
                    {...register('email')}
                  />
                </div>
              </div>
              <div className="page-form__row page-form__row--2col">
                <div className="page-form__field">
                  <Input
                    id="contact-phone"
                    label="Telefon"
                    type="tel"
                    placeholder="+998 XX XXX XX XX"
                    autoComplete="tel"
                    error={errors.phone ? "Telefon raqami juda uzun" : undefined}
                    {...register('phone')}
                  />
                </div>
                <div className="page-form__field">
                  <Select
                    id="contact-topic"
                    label="Mavzu"
                    required
                    options={TOPIC_OPTIONS}
                    error={errors.topic ? "Mavzuni tanlang" : undefined}
                    {...register('topic')}
                  />
                </div>
              </div>
              <div className="page-form__field">
                <Textarea
                  id="contact-message"
                  label="Xabaringiz"
                  required
                  rows={5}
                  placeholder="Savolingiz yoki muammongizni batafsil yozing..."
                  error={errors.message ? "Xabar matnini kiriting (kamida 5 belgi)" : undefined}
                  {...register('message')}
                />
              </div>
              <div className="page-form__field">
                <Select
                  id="contact-language"
                  label="Javob tili"
                  options={LANGUAGE_OPTIONS}
                  {...register('language')}
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  type="checkbox"
                  id="contact-interpreter"
                  style={{ width: '20px', height: '20px', accentColor: 'var(--page-primary)' }}
                  {...register('needs_sign_language')}
                />
                <label htmlFor="contact-interpreter" style={{ fontSize: '0.9375rem', color: 'var(--page-fg-muted)' }}>
                  Imo-ishora tili tarjimoni kerak
                </label>
              </div>
              <Button type="submit" isLoading={isSubmitting} style={{ alignSelf: 'flex-start' }}>
                {!isSubmitting && <Send size={16} aria-hidden="true" />}
                {isSubmitting ? "Yuborilmoqda..." : "Xabar yuborish"}
              </Button>
            </form>
          )}
        </div>
      </section>

      {/* Developer contact */}
      <section className="page-section" aria-label="Tizim dasturchisi">
        <div className="page-container page-container--narrow">
          <DeveloperContactCard variant="full" />
        </div>
      </section>

      {/* Map */}
      <section className="page-section page-section--muted" aria-labelledby="map-heading">
        <div className="page-container page-container--narrow">
          <h2 id="map-heading" className="page-section__heading">Bizning manzil</h2>
          <div style={{
            width: '100%', height: '300px',
            background: 'var(--page-bg)', border: '1px solid var(--page-border)',
            borderRadius: 'var(--page-radius)', display: 'flex', alignItems: 'center',
            justifyContent: 'center', flexDirection: 'column', gap: '8px',
          }}>
            <MapPin size={32} style={{ color: 'var(--page-fg-subtle)' }} aria-hidden="true" />
            <p style={{ color: 'var(--page-fg-muted)', fontSize: '0.9375rem', margin: 0 }}>Buxoro shahri, O'zbekiston Respublikasi</p>
            <a
              href="https://www.openstreetmap.org/search?query=bukhara+uzbekistan"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--page-primary)', fontSize: '0.875rem' }}
            >
              Xaritada ko'rish <span aria-hidden="true">→</span>
              <span className="sr-only"> (yangi oynada ochiladi)</span>
            </a>
          </div>
        </div>
      </section>

      <div className="page-container page-container--narrow" style={{ paddingBlock: '2rem' }}>
        <FeedbackWidget pagePath="/contact" />
      </div>
    </PageLayout>
  );
}
