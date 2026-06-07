/**
 * CreativeWorkshops — Accessible art/music/craft workshops from real data.
 *
 * Workshops come from cul_workshops (localized jsonb). 'Yozilish' performs a
 * real insert into cul_workshop_enrollments; the button toggles to an enrolled
 * state and un-enrolling (destructive) is gated behind a confirm Dialog.
 * Capacity is honoured: full workshops without an existing enrollment are
 * disabled with an honest label.
 */
import { useMemo, useState } from 'react';
import { ArrowLeft, Calendar, MapPin, Users, Clock, Check, UserPlus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Dialog, useDialog } from '@/components/ui';
import { useCultureWorkshops, useWorkshopEnrollment } from './useCultureData';
import { localized } from './localized';
import { formatUzs } from './cultureLabels';
import type { WorkshopRow } from './cultureApi';
import { CultureGridSkeleton, CultureErrorState, CultureEmptyState } from './CultureStates';

interface Props {
  onBack: () => void;
}

export function CreativeWorkshops({ onBack }: Props) {
  const { t, i18n } = useTranslation('culture');
  const lang = i18n.language;

  const { data: workshops, loading, error, refetch } = useCultureWorkshops();
  const enrollment = useWorkshopEnrollment();

  const leaveDialog = useDialog();
  const [pendingLeave, setPendingLeave] = useState<WorkshopRow | null>(null);

  const sorted = useMemo(() => workshops, [workshops]);

  const openLeaveConfirm = (workshop: WorkshopRow) => {
    setPendingLeave(workshop);
    leaveDialog.open();
  };

  const confirmLeave = async () => {
    if (!pendingLeave) return;
    await enrollment.unenroll(pendingLeave.id);
    leaveDialog.close();
    setPendingLeave(null);
  };

  return (
    <div>
      <button className="cu-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('back', 'Orqaga')}
      </button>

      <h1 className="cu-section-title cu-page-title">
        <span aria-hidden="true">🎶</span> {t('workshops.title', 'Ijodiy ustaxonalar')}
      </h1>
      <p className="cu-page-sub">
        {t('workshops.subtitle', "Professional murabbiylar boshchiligida moslashtirilgan ijodiy darslar")}
      </p>

      {!enrollment.isSignedIn && !loading && !error && (
        <p className="cu-note" role="note">
          {t('workshops.sign_in_note', 'Ustaxonaga yozilish uchun tizimga kiring.')}
        </p>
      )}

      <div className="cu-sr-only" aria-live="polite">
        {enrollment.busyId ? t('workshops.updating', 'Yangilanmoqda') : ''}
      </div>

      {loading ? (
        <CultureGridSkeleton count={4} />
      ) : error ? (
        <CultureErrorState message={error} onRetry={refetch} />
      ) : sorted.length === 0 ? (
        <CultureEmptyState
          emoji="🎶"
          title={t('workshops.empty_title', 'Hozircha ustaxonalar yoʻq')}
          description={t('workshops.empty_desc', 'Yangi ustaxonalar qoʻshilishi bilan shu yerda koʻrinadi.')}
        />
      ) : (
        <div className="cu-grid">
          {sorted.map((w) => {
            const isEnrolled = enrollment.enrolledIds.has(w.id);
            const isBusy = enrollment.busyId === w.id;
            const enrolledCount = w.current_enrolled ?? 0;
            const capacity = w.max_participants ?? null;
            const isFull = capacity !== null && enrolledCount >= capacity && !isEnrolled;
            const title = localized(w.title, lang);

            return (
              <div key={w.id} className="cu-card cu-card-static" role="article" aria-label={title}>
                <div className="cu-card-banner cu-card-banner-violet" aria-hidden="true">
                  <span>🎨</span>
                </div>
                <div className="cu-card-body">
                  <div className="cu-card-title">{title}</div>
                  {w.trainer_name && (
                    <div className="cu-card-trainer">
                      <span aria-hidden="true">👤</span> {w.trainer_name}
                    </div>
                  )}
                  {localized(w.description, lang) && (
                    <div className="cu-card-desc">{localized(w.description, lang)}</div>
                  )}

                  <div className="cu-card-line">
                    <MapPin size={11} aria-hidden="true" style={{ verticalAlign: '-2px' }} />{' '}
                    {w.is_online
                      ? t('online', 'Onlayn')
                      : w.location || t('location_tbd', 'Joʻyi aniqlanmoqda')}
                    {w.schedule && (
                      <>
                        {' · '}
                        <Calendar size={11} aria-hidden="true" style={{ verticalAlign: '-2px' }} />{' '}
                        {w.schedule}
                      </>
                    )}
                    {w.time_slot && (
                      <>
                        {' · '}
                        <Clock size={11} aria-hidden="true" style={{ verticalAlign: '-2px' }} />{' '}
                        {w.time_slot}
                      </>
                    )}
                  </div>

                  <div className="cu-card-meta">
                    {(w.suitable_disabilities ?? []).map((d) => (
                      <span key={d} className="cu-badge cu-badge-fuchsia">
                        {t(`disability.${d}`, d)}
                      </span>
                    ))}
                    {w.is_online && (
                      <span className="cu-badge cu-badge-indigo">
                        <span aria-hidden="true">🌐</span> {t('online', 'Onlayn')}
                      </span>
                    )}
                    {w.adaptive_tools_provided && (
                      <span className="cu-badge cu-badge-indigo">
                        {t('workshops.adaptive_tools', 'Moslashtirilgan asboblar')}
                      </span>
                    )}
                    {w.is_free ? (
                      <span className="cu-badge cu-badge-emerald">{t('free', 'Bepul')}</span>
                    ) : w.price_uzs ? (
                      <span className="cu-badge cu-badge-amber">
                        {formatUzs(w.price_uzs)} {t('soum', "so'm")}
                      </span>
                    ) : null}
                  </div>

                  <div className="cu-card-footer">
                    <span className="cu-card-capacity">
                      <Users size={12} aria-hidden="true" style={{ verticalAlign: '-2px' }} />{' '}
                      {capacity !== null
                        ? `${enrolledCount}/${capacity}`
                        : enrolledCount}
                    </span>

                    {isEnrolled ? (
                      <button
                        className="cu-btn cu-btn-outline cu-btn-sm"
                        onClick={() => openLeaveConfirm(w)}
                        disabled={isBusy}
                        aria-pressed={true}
                      >
                        <Check size={14} aria-hidden="true" />{' '}
                        {isBusy ? t('state.saving', 'Saqlanmoqda…') : t('workshops.enrolled', 'Yozilgan')}
                      </button>
                    ) : isFull ? (
                      <span className="cu-badge cu-badge-amber">{t('workshops.full', "Joʻylar toʻlgan")}</span>
                    ) : (
                      <button
                        className="cu-btn cu-btn-primary cu-btn-sm"
                        onClick={() => enrollment.enroll(w.id)}
                        disabled={isBusy || !enrollment.isSignedIn}
                        aria-pressed={false}
                      >
                        <UserPlus size={14} aria-hidden="true" />{' '}
                        {isBusy ? t('state.saving', 'Saqlanmoqda…') : t('workshops.enroll', 'Yozilish')}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Un-enroll confirm */}
      <Dialog
        isOpen={leaveDialog.isOpen}
        onClose={leaveDialog.close}
        title={t('workshops.leave_title', 'Yozilishni bekor qilasizmi?')}
        {...(pendingLeave
          ? {
              description: t('workshops.leave_desc', 'Ustaxona: {{title}}', {
                title: localized(pendingLeave.title, lang),
              }),
            }
          : {})}
        size="sm"
      >
        <div className="cu-dialog-actions">
          <button className="cu-btn cu-btn-outline" onClick={leaveDialog.close}>
            {t('keep', 'Yoʻq, qoldirish')}
          </button>
          <button
            className="cu-btn cu-btn-danger"
            onClick={confirmLeave}
            disabled={enrollment.busyId === pendingLeave?.id}
          >
            {t('workshops.leave_confirm', 'Ha, bekor qilish')}
          </button>
        </div>
      </Dialog>
    </div>
  );
}
