import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { PageLayout, PageHeader, Breadcrumbs, FeedbackWidget } from '../_shared';
import { Heart, Monitor, Coffee, Zap, GraduationCap, Accessibility, Users, Briefcase, Send, CheckCircle } from 'lucide-react';
import { Dialog, useDialog, Input, Textarea, Button } from '@/components/ui';
import {
  spontaneousApplicationSchema,
  submitSpontaneousApplication,
  type SpontaneousApplicationInput,
} from '../pagesApi';

const BENEFITS = [
  { icon: Heart, title: "Ijtimoiy ta'sir", desc: "Millionlab to'siqlarni engishga yordam bering" },
  { icon: Monitor, title: "Remote ish", desc: "Uydan ishlash — ko'pchilik pozitsiyalar uchun" },
  { icon: Coffee, title: "Moslashuvchan jadval", desc: "Hayot va ish balansini hurmat qilamiz" },
  { icon: Zap, title: "Zamonaviy texnologiya", desc: "React, TypeScript, Supabase, AI — eng yangi stacklar" },
  { icon: GraduationCap, title: "Professional o'sish", desc: "Konferensiya va kurslar uchun ajratilgan byudjet" },
  { icon: Accessibility, title: "Inklyuziv muhit", desc: "Nogironligi bo'lgan kadrlarni faol qo'llab-quvvatlaymiz" },
];

/**
 * Careers — honest state.
 *
 * support.job_postings is currently EMPTY, so we do NOT fabricate openings.
 * The page shows an explicit "no open positions" message and invites a
 * spontaneous application, which is submitted through the deployed
 * contact-submit edge function (topic = "careers"). When the job_postings table
 * is seeded and a /careers role-detail surface exists, role-specific applications
 * can use the job-application-submit function (see shared-requests-pages.md).
 */
export function CareersPage() {
  const { t } = useTranslation('pages');
  const dialog = useDialog();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm<SpontaneousApplicationInput>({
    resolver: zodResolver(spontaneousApplicationSchema),
    defaultValues: { name: '', email: '', phone: '', message: '' },
  });

  async function onSubmit(values: SpontaneousApplicationInput) {
    const res = await submitSpontaneousApplication(values);
    if (res.error) {
      toast.error("Ariza yuborilmadi. Iltimos, qayta urinib ko'ring.");
      throw new Error(res.error);
    }
    toast.success("Arizangiz yuborildi.");
  }

  function closeDialog() {
    dialog.close();
    reset();
  }

  return (
    <PageLayout
      title={t('careers.title')}
      description="IMKON jamoasiga qo'shiling — texnologiya orqali ijtimoiy ta'sir ko'rsating"
      relatedLinks={[
        { to: '/about', label: t('about.title') },
        { to: '/partnership', label: t('partnership.title') },
        { to: '/contact', label: t('contact.title') },
      ]}
    >
      <PageHeader
        title={t('careers.title')}
        subtitle={t('careers.subtitle')}
        gradient="amber"
      >
        <Breadcrumbs items={[
          { label: t('about.title'), to: "/about" },
          { label: t('careers.title') },
        ]} />
      </PageHeader>

      {/* Why IMKON */}
      <section className="page-section" aria-labelledby="why-heading">
        <div className="page-container">
          <h2 id="why-heading" className="page-section__heading">Nima uchun IMKON?</h2>
          <p className="page-section__sub">
            Biz shunchaki dastur yaratmaymiz — insonlarning hayotini o'zgartiramiz
          </p>
          <div className="page-feature-grid">
            {BENEFITS.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="page-feature-card">
                <div className="page-feature-card__icon" style={{ background: 'var(--page-bg-accent)' }}>
                  <Icon size={22} style={{ color: 'var(--page-primary)' }} aria-hidden="true" />
                </div>
                <h3 className="page-feature-card__title">{title}</h3>
                <p className="page-feature-card__desc">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Open positions — honest empty state */}
      <section className="page-section page-section--muted" aria-labelledby="positions-heading">
        <div className="page-container page-container--narrow">
          <h2 id="positions-heading" className="page-section__heading">{t('careers.open_positions')}</h2>
          <div
            style={{
              textAlign: 'center', padding: '2.5rem 1.5rem',
              background: 'var(--page-bg)', border: '1px solid var(--page-border)',
              borderRadius: 'var(--page-radius)',
            }}
          >
            <Briefcase size={40} style={{ margin: '0 auto 16px', color: 'var(--page-fg-subtle)' }} aria-hidden="true" />
            <h3 style={{ fontFamily: 'var(--page-font-heading)', fontSize: '1.125rem', fontWeight: 700, margin: '0 0 8px', color: 'var(--page-fg)' }}>
              {t('careers.none_title')}
            </h3>
            <p style={{ color: 'var(--page-fg-muted)', fontSize: '0.9375rem', lineHeight: 1.7, maxWidth: '520px', margin: '0 auto 20px' }}>
              {t('careers.none_body')}
            </p>
            <Button type="button" onClick={dialog.open}>
              <Send size={16} aria-hidden="true" /> {t('careers.apply_spontaneous')}
            </Button>
          </div>
        </div>
      </section>

      {/* Diversity */}
      <section className="page-section" aria-labelledby="diversity-heading">
        <div className="page-container page-container--narrow" style={{ textAlign: 'center' }}>
          <Users size={32} style={{ color: 'var(--page-primary)', margin: '0 auto 16px' }} aria-hidden="true" />
          <h2 id="diversity-heading" className="page-section__heading">Xilma-xillik va inklyuzivlik</h2>
          <p style={{ fontSize: '0.9375rem', color: 'var(--page-fg-muted)', lineHeight: 1.7, maxWidth: '600px', margin: '0 auto' }}>
            IMKON barcha nomzodlarni jins, etnik kelib chiqish, din, yosh, jismoniy holat va
            boshqa xususiyatlardan qat'i nazar teng baholaydi. Nogironligi bo'lgan kadrlar uchun
            maxsus ixtisoslashtirilgan ish muhiti va qo'shimcha qo'llab-quvvatlash taqdim etiladi.
            Agar ariza topshirish jarayonida maxsus moslashtirish kerak bo'lsa — iltimos bizga
            xabar bering.
          </p>
        </div>
      </section>

      <div className="page-container page-container--narrow" style={{ paddingBlock: '2rem' }}>
        <FeedbackWidget pagePath="/careers" />
      </div>

      {/* Spontaneous application dialog */}
      <Dialog
        isOpen={dialog.isOpen}
        onClose={closeDialog}
        title={t('careers.apply_spontaneous')}
        description={t('careers.apply_desc')}
        size="lg"
      >
        {isSubmitSuccessful ? (
          <div style={{ textAlign: 'center', padding: '1rem' }} role="status" aria-live="polite">
            <CheckCircle size={48} style={{ color: 'var(--page-success)', margin: '0 auto 16px' }} aria-hidden="true" />
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700, margin: '0 0 8px' }}>{t('careers.apply_success_title')}</h3>
            <p style={{ color: 'var(--page-fg-muted)' }}>{t('careers.apply_success_body')}</p>
            <Button type="button" variant="outline" onClick={closeDialog} style={{ marginTop: '16px' }}>
              {t('common.close')}
            </Button>
          </div>
        ) : (
          <form className="page-form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <Input
              id="career-name"
              label="Ismingiz"
              required
              autoComplete="name"
              error={errors.name ? "Ismingizni kiriting (kamida 2 belgi)" : undefined}
              {...register('name')}
            />
            <Input
              id="career-email"
              label="Email"
              type="email"
              required
              autoComplete="email"
              error={errors.email ? "To'g'ri email manzil kiriting" : undefined}
              {...register('email')}
            />
            <Input
              id="career-phone"
              label="Telefon"
              type="tel"
              autoComplete="tel"
              error={errors.phone ? "Telefon raqami juda uzun" : undefined}
              {...register('phone')}
            />
            <Textarea
              id="career-message"
              label="O'zingiz va qiziqishingiz haqida"
              required
              rows={5}
              placeholder="Qaysi yo'nalishda ishlamoqchisiz va tajribangiz haqida qisqacha yozing..."
              error={errors.message ? "Matn kiriting (kamida 5 belgi)" : undefined}
              {...register('message')}
            />
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <Button type="button" variant="outline" onClick={closeDialog} disabled={isSubmitting}>
                {t('common.cancel')}
              </Button>
              <Button type="submit" isLoading={isSubmitting}>
                {!isSubmitting && <Send size={16} aria-hidden="true" />}
                {isSubmitting ? "Yuborilmoqda..." : t('careers.apply')}
              </Button>
            </div>
          </form>
        )}
      </Dialog>
    </PageLayout>
  );
}
