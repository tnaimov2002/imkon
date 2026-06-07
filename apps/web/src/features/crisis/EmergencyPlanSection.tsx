import { forwardRef, useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { FileText, CheckCircle2, Circle, RefreshCw, Pencil } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { Dialog } from '@/components/ui/Dialog';
import { Textarea } from '@/components/ui/Textarea';
import { toast } from 'sonner';
import type { UseEmergencyPlan } from './useEmergencyPlan';
import type { PlanSection } from './crisisApi';

const editorSchema = z.object({
  detail: z.string().max(2000),
});
type EditorValues = z.infer<typeof editorSchema>;

interface Props {
  controller: UseEmergencyPlan;
}

function formatDate(iso: string | null, locale: string): string | null {
  if (!iso) return null;
  try {
    return new Intl.DateTimeFormat(locale === 'uz-cyrl' ? 'uz' : locale, {
      dateStyle: 'medium',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export const EmergencyPlanSection = forwardRef<HTMLElement, Props>(
  ({ controller }, ref) => {
    const { t, i18n } = useTranslation('crisis');
    const { plan, loadState, saving, reload, saveSection } = controller;
    const [editing, setEditing] = useState<PlanSection | null>(null);

    const {
      register,
      handleSubmit,
      reset,
      formState: { errors },
    } = useForm<EditorValues>({
      resolver: zodResolver(editorSchema),
      defaultValues: { detail: '' },
    });

    const openEditor = useCallback(
      (section: PlanSection) => {
        setEditing(section);
        reset({ detail: section.detail ?? '' });
      },
      [reset],
    );

    const onSubmit = useCallback(
      async (values: EditorValues) => {
        if (!editing) return;
        const ok = await saveSection(editing.key, values.detail.trim(), true);
        if (ok) {
          toast.success(t('plan.saved'));
          setEditing(null);
        } else {
          toast.error(t('plan.saveError'));
        }
      },
      [editing, saveSection, t],
    );

    const doneCount = plan.steps.filter((s) => s.done).length;
    const total = plan.steps.length;
    const lastReviewed = formatDate(plan.last_reviewed_at, i18n.language);

    return (
      <Card>
        <section ref={ref} aria-labelledby="crisis-plan-heading" tabIndex={-1} className="focus-visible:outline-none">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-50">
                <FileText className="h-5 w-5 text-blue-600" aria-hidden="true" />
              </div>
              <div className="flex-1">
                <h2 id="crisis-plan-heading" className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>
                  {t('plan.title')}
                </h2>
                <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
                  {t('plan.subtitle')}
                </p>
              </div>
              {loadState === 'loaded' && (
                <Badge variant={doneCount === total ? 'success' : 'warning'} size="sm">
                  {t('plan.progress', { done: doneCount, total })}
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {loadState === 'loading' || loadState === 'idle' ? (
              <div className="space-y-2" aria-hidden="true">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : loadState === 'unauthenticated' ? (
              <p className="text-sm py-2" style={{ color: 'var(--theme-text-secondary)' }}>
                {t('plan.authRequired')}
              </p>
            ) : loadState === 'error' ? (
              <div className="rounded-lg border border-red-200 bg-red-50 p-4" role="alert">
                <p className="text-sm text-red-800">{t('plan.loadError')}</p>
                <Button variant="outline" size="sm" className="mt-3" onClick={reload}>
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  {t('common.retry')}
                </Button>
              </div>
            ) : (
              <>
                <ul className="space-y-2 list-none p-0">
                  {plan.steps.map((s) => (
                    <li
                      key={s.key}
                      className="flex items-center gap-2 p-2 rounded-lg"
                      style={{ background: 'var(--theme-surface-2)' }}
                    >
                      {s.done ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" aria-hidden="true" />
                      ) : (
                        <Circle className="h-5 w-5 text-gray-400 shrink-0" aria-hidden="true" />
                      )}
                      <span className="flex-1 min-w-0">
                        <span className="text-sm block" style={{ color: s.done ? 'var(--theme-text)' : 'var(--theme-text-muted)' }}>
                          {t(`plan.sections.${s.key}`)}
                        </span>
                        <span className="sr-only">
                          {s.done ? t('plan.done') : t('plan.notDone')}
                        </span>
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        className="ml-auto shrink-0"
                        onClick={() => openEditor(s)}
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                        {s.done ? t('plan.edit') : t('plan.complete')}
                      </Button>
                    </li>
                  ))}
                </ul>
                <p className="text-xs mt-3" style={{ color: 'var(--theme-text-muted)' }}>
                  {lastReviewed
                    ? t('plan.lastReviewed', { date: lastReviewed })
                    : t('plan.neverReviewed')}
                </p>
              </>
            )}
          </CardContent>
        </section>

        <Dialog
          isOpen={editing !== null}
          onClose={() => setEditing(null)}
          title={t('plan.editorTitle', {
            section: editing ? t(`plan.sections.${editing.key}`) : '',
          })}
          description={t('plan.editorDescription')}
          size="lg"
        >
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <Textarea
              id="plan-section-detail"
              rows={6}
              label={editing ? t(`plan.sections.${editing.key}`) : t('plan.editorPlaceholder')}
              hideLabel
              placeholder={t('plan.editorPlaceholder')}
              error={errors.detail?.message}
              {...register('detail')}
            />
            <div className="flex flex-col sm:flex-row gap-2">
              <Button type="submit" isLoading={saving} className="w-full sm:w-auto">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                {t('plan.markDone')}
              </Button>
              <Button type="button" variant="outline" onClick={() => setEditing(null)} className="w-full sm:w-auto">
                {t('plan.cancel')}
              </Button>
            </div>
          </form>
        </Dialog>
      </Card>
    );
  },
);
EmergencyPlanSection.displayName = 'EmergencyPlanSection';
