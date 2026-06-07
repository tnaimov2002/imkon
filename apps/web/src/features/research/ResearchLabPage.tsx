import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  Microscope, BookOpen, Users, FileText, Beaker, Shield,
  AlertCircle, ExternalLink, CheckCircle2, FlaskConical, Building2,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { Dialog, useDialog } from '@/components/ui/Dialog';
import { cn } from '@/lib/utils';
import { useAuth } from '@/features/auth/AuthProvider';
import { fetchProjects, applyToProject, type ProjectRow } from './researchApi';
import './research.css';

type StatusFilter = 'all' | 'recruiting' | 'active' | 'completed';

const STATUS_FILTERS: StatusFilter[] = ['all', 'recruiting', 'active', 'completed'];

function statusVariant(status: string | null): 'success' | 'info' | 'default' {
  if (status === 'active') return 'success';
  if (status === 'recruiting') return 'info';
  return 'default';
}

export function ResearchLabPage() {
  const { t } = useTranslation('research');
  const { user } = useAuth();
  const applyDialog = useDialog();

  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [selected, setSelected] = useState<ProjectRow | null>(null);
  const [applying, setApplying] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await fetchProjects();
    if (res.error) {
      setError(res.error);
      setProjects([]);
    } else {
      setProjects(res.data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(
    () => (filter === 'all' ? projects : projects.filter((p) => p.status === filter)),
    [projects, filter],
  );

  // Real publications derived only from projects that actually carry a link/summary.
  const publications = useMemo(
    () => projects.filter((p) => p.publication_url || p.findings_summary),
    [projects],
  );

  const openApply = useCallback(
    (project: ProjectRow) => {
      setSelected(project);
      applyDialog.open();
    },
    [applyDialog],
  );

  const confirmApply = useCallback(async () => {
    if (!selected) return;
    if (!user?.id) {
      toast.error(t('toast.auth_required'));
      return;
    }
    setApplying(true);
    const res = await applyToProject({
      user_id: user.id,
      project_id: selected.id,
      title: t('notify.apply_title'),
      body: t('notify.apply_body', { project: selected.title }),
    });
    setApplying(false);
    if (res.error || !res.data) {
      toast.error(t('toast.apply_failed'));
      return;
    }
    applyDialog.close();
    setSelected(null);
    toast.success(t('toast.applied'), { description: t('toast.applied_desc') });
  }, [selected, user, applyDialog, t]);

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Hero — buttons are real anchors to the relevant sections */}
      <div
        className="rounded-2xl overflow-hidden p-6 md:p-8"
        style={{ background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 40%, #4338ca 100%)' }}
      >
        <div className="flex items-center gap-2 mb-2">
          <Microscope className="h-6 w-6 text-indigo-300" aria-hidden="true" />
          <Badge variant="info" size="sm" className="bg-indigo-400/20 text-indigo-100 border border-indigo-400/30">
            {t('hero.badge')}
          </Badge>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">{t('hero.title')}</h1>
        <p className="text-indigo-100 max-w-2xl text-sm">{t('hero.subtitle')}</p>
        <div className="flex flex-wrap gap-3 mt-4">
          <a
            href="#rl-publications"
            className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg text-base font-medium bg-indigo-500 hover:bg-indigo-600 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#ff6b00]"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" /> {t('hero.publications')}
          </a>
          <a
            href="#rl-projects"
            className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg text-base font-medium border-2 border-indigo-300/60 text-indigo-50 hover:bg-indigo-400/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#ff6b00]"
          >
            <Users className="h-4 w-4" aria-hidden="true" /> {t('hero.participate')}
          </a>
        </div>
      </div>

      {/* Stats — counts derived from real data only */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        {[
          { value: projects.length, label: t('stats.projects'), icon: FlaskConical },
          { value: projects.filter((p) => p.status === 'recruiting').length, label: t('stats.recruiting'), icon: Users },
          { value: publications.length, label: t('stats.publications'), icon: FileText },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={i} className="p-4 rounded-xl border text-center" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
              <Icon className="h-6 w-6 mx-auto mb-1 text-[#4338ca]" aria-hidden="true" />
              <div className="font-bold text-xl" style={{ color: '#4338ca' }}>
                {loading ? '—' : s.value}
              </div>
              <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{s.label}</div>
            </div>
          );
        })}
      </div>

      {/* Projects */}
      <section id="rl-projects" aria-labelledby="rl-projects-heading">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2
            id="rl-projects-heading"
            className="text-lg font-semibold flex items-center gap-2"
            style={{ color: 'var(--theme-text)' }}
          >
            <Beaker className="h-5 w-5 text-[#4338ca]" aria-hidden="true" /> {t('projects.title')}
          </h2>
          <div role="group" aria-label={t('projects.filter_label')} className="flex gap-1.5 flex-wrap">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                aria-pressed={filter === f}
                className={cn(
                  'rl-filter px-3 py-1.5 rounded-full text-xs font-medium min-h-[36px]',
                  filter === f ? 'bg-[#4338ca] text-white' : '',
                )}
                style={filter !== f ? { color: 'var(--theme-text-secondary)', background: 'var(--theme-surface-2)' } : undefined}
              >
                {t(`projects.filter.${f}`)}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="space-y-3" aria-busy="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="p-4 rounded-xl border" style={{ borderColor: 'var(--theme-border)' }}>
                <Skeleton className="h-5 w-2/3 mb-2" label={t('state.loading')} />
                <Skeleton className="h-4 w-full mb-1" label={t('state.loading')} />
                <Skeleton className="h-4 w-1/2" label={t('state.loading')} />
              </div>
            ))}
          </div>
        ) : error ? (
          <Card>
            <CardContent className="py-10 text-center">
              <AlertCircle className="h-8 w-8 mx-auto mb-2 text-red-500" aria-hidden="true" />
              <p className="font-medium" style={{ color: 'var(--theme-text)' }}>{t('state.error_title')}</p>
              <p className="text-sm mt-1" style={{ color: 'var(--theme-text-muted)' }}>{t('state.error_desc')}</p>
              <Button variant="outline" className="mt-4" onClick={() => void load()}>{t('state.retry')}</Button>
            </CardContent>
          </Card>
        ) : filtered.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center">
              <Beaker className="h-8 w-8 mx-auto mb-2" style={{ color: 'var(--theme-text-muted)' }} aria-hidden="true" />
              <p className="font-medium" style={{ color: 'var(--theme-text)' }}>
                {projects.length === 0 ? t('state.empty_title') : t('state.empty_filtered_title')}
              </p>
              <p className="text-sm mt-1" style={{ color: 'var(--theme-text-muted)' }}>
                {projects.length === 0 ? t('state.empty_desc') : t('state.empty_filtered_desc')}
              </p>
            </CardContent>
          </Card>
        ) : (
          <ul className="space-y-3">
            {filtered.map((p) => (
              <li key={p.id}>
                <div className="p-4 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
                  <div className="flex items-start gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="font-semibold text-sm" style={{ color: 'var(--theme-text)' }}>{p.title}</h3>
                        {p.status && (
                          <Badge variant={statusVariant(p.status)} size="sm">{t(`projects.status.${p.status}`, { defaultValue: p.status })}</Badge>
                        )}
                        {p.ethics_approved && (
                          <Badge variant="success" size="sm">
                            <CheckCircle2 className="h-3 w-3 mr-1 inline" aria-hidden="true" />{t('projects.ethics_approved')}
                          </Badge>
                        )}
                      </div>
                      {p.description && (
                        <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{p.description}</p>
                      )}
                      <dl className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
                        {p.lead_researcher && (
                          <div className="inline-flex items-center gap-1">
                            <dt className="sr-only">{t('projects.lead')}</dt>
                            <Users className="h-3 w-3" aria-hidden="true" />
                            <dd>{p.lead_researcher}</dd>
                          </div>
                        )}
                        {p.institution && (
                          <div className="inline-flex items-center gap-1">
                            <dt className="sr-only">{t('projects.institution')}</dt>
                            <Building2 className="h-3 w-3" aria-hidden="true" />
                            <dd>{p.institution}</dd>
                          </div>
                        )}
                      </dl>
                      {p.participation_criteria && (
                        <p className="text-xs mt-2" style={{ color: 'var(--theme-text-secondary)' }}>
                          <span className="font-medium">{t('projects.criteria')}: </span>{p.participation_criteria}
                        </p>
                      )}
                    </div>
                    {(p.status === 'recruiting' || p.status === 'active') && (
                      <Button className="text-xs shrink-0" onClick={() => openApply(p)}>
                        <Users className="h-3.5 w-3.5" aria-hidden="true" /> {t('projects.join')}
                      </Button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Publications — honest: only real linked/summarized projects, else empty */}
      <section id="rl-publications">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-50"><FileText className="h-5 w-5 text-purple-600" aria-hidden="true" /></div>
              <div>
                <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('publications.title')}</h2>
                <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('publications.subtitle')}</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-16 w-full" label={t('state.loading')} />
            ) : publications.length === 0 ? (
              <div className="py-8 text-center">
                <BookOpen className="h-8 w-8 mx-auto mb-2" style={{ color: 'var(--theme-text-muted)' }} aria-hidden="true" />
                <p className="font-medium" style={{ color: 'var(--theme-text)' }}>{t('publications.empty_title')}</p>
                <p className="text-sm mt-1" style={{ color: 'var(--theme-text-muted)' }}>{t('publications.empty_desc')}</p>
              </div>
            ) : (
              <ul className="space-y-3">
                {publications.map((p) => (
                  <li key={p.id} className="p-4 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
                    <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{p.title}</div>
                    {p.lead_researcher && (
                      <div className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>{p.lead_researcher}</div>
                    )}
                    {p.findings_summary && (
                      <p className="text-xs mt-2" style={{ color: 'var(--theme-text-secondary)' }}>{p.findings_summary}</p>
                    )}
                    {p.publication_url && (
                      <a
                        href={p.publication_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium mt-2 text-[#4338ca] underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] rounded"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /> {t('publications.read')}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Participation opportunities — honest empty state (no backing table) */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-50"><Users className="h-5 w-5 text-emerald-600" aria-hidden="true" /></div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('opportunities.title')}</h2>
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('opportunities.subtitle')}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="py-6 text-center">
            <Users className="h-8 w-8 mx-auto mb-2" style={{ color: 'var(--theme-text-muted)' }} aria-hidden="true" />
            <p className="font-medium" style={{ color: 'var(--theme-text)' }}>{t('opportunities.empty_title')}</p>
            <p className="text-sm mt-1" style={{ color: 'var(--theme-text-muted)' }}>{t('opportunities.empty_desc')}</p>
          </div>
        </CardContent>
      </Card>

      {/* Ethics note */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <Shield className="h-5 w-5 text-[#4338ca] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
              <p className="font-medium mb-1" style={{ color: 'var(--theme-text)' }}>{t('ethics.title')}</p>
              <p>{t('ethics.body')}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Apply confirmation dialog */}
      <Dialog
        isOpen={applyDialog.isOpen}
        onClose={applyDialog.close}
        title={t('apply.title')}
        description={selected ? t('apply.desc', { project: selected.title }) : ''}
        size="md"
      >
        <div className="space-y-4">
          {selected?.participation_criteria && (
            <div className="rounded-lg p-3 text-sm" style={{ background: 'var(--theme-surface-2)', color: 'var(--theme-text-secondary)' }}>
              <span className="font-medium" style={{ color: 'var(--theme-text)' }}>{t('projects.criteria')}: </span>
              {selected.participation_criteria}
            </div>
          )}
          <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('apply.honest_note')}</p>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={applyDialog.close}>{t('apply.cancel')}</Button>
            <Button onClick={confirmApply} isLoading={applying}>
              <Users className="h-4 w-4" aria-hidden="true" /> {t('apply.confirm')}
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
