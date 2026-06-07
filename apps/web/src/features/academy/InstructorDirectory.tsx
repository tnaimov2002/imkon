/**
 * InstructorDirectory — honest instructor list derived from the real catalogue.
 *
 * There is no instructors table exposed to the client today, so instead of
 * fabricating nine instructors with invented ratings and student counts, we
 * aggregate the distinct, real `instructor_name` values that actually appear on
 * catalogue courses (public.list_courses) and show only what is true: the
 * instructor's name and the real courses they teach. Each course opens its real
 * detail page. Loading / error / empty states are explicit.
 */
import { useState, useEffect, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Users, BookOpen, Loader2, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';
import * as api from './academyApi';
import { localizedTitle } from './academyApi';
import type { AcademyCourse } from './academyApi';

interface Props {
  onBack: () => void;
  onOpenCourse: (slug: string) => void;
}

interface Instructor {
  name: string;
  courses: AcademyCourse[];
}

export function InstructorDirectory({ onBack, onOpenCourse }: Props) {
  const { t, i18n } = useTranslation('academy');
  const lang = i18n.language;

  const [courses, setCourses] = useState<AcademyCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const data = await api.listCourses({ limit: 200 });
      setCourses(data);
    } catch {
      setError(true);
      setCourses([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const instructors = useMemo<Instructor[]>(() => {
    const map = new Map<string, AcademyCourse[]>();
    for (const c of courses) {
      const name = c.instructor_name?.trim();
      if (!name) continue;
      const list = map.get(name) ?? [];
      list.push(c);
      map.set(name, list);
    }
    return Array.from(map.entries())
      .map(([name, list]) => ({ name, courses: list }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [courses]);

  return (
    <div>
      <button className="acad-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <h1 className="acad-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>{t('instructors.title')}</h1>

      <div aria-live="polite" aria-busy={loading}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem 0' }}>
            <Loader2 className="acad-spin" size={32} aria-label={t('common.loading')} style={{ color: '#047857' }} />
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
            <Users size={40} aria-hidden="true" style={{ color: '#d1d5db', margin: '0 auto 0.75rem' }} />
            <p style={{ color: '#4b5563', marginBottom: '1rem', fontSize: '0.88rem' }}>{t('instructors.error')}</p>
            <button className="acad-btn acad-btn-outline" onClick={load}>
              <RefreshCw size={16} aria-hidden="true" /> {t('common.retry')}
            </button>
          </div>
        ) : instructors.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
            <Users size={40} aria-hidden="true" style={{ color: '#d1d5db', margin: '0 auto 0.75rem' }} />
            <p style={{ color: '#4b5563', fontSize: '0.88rem' }}>{t('instructors.empty')}</p>
          </div>
        ) : (
          instructors.map((ins) => {
            const isOpen = expanded === ins.name;
            const panelId = `acad-ins-${ins.name.replace(/\s+/g, '-')}`;
            return (
              <div key={ins.name} style={{ background: 'white', borderRadius: '16px', border: '1.5px solid #f3f4f6', marginBottom: '0.6rem', overflow: 'hidden' }}>
                <button
                  onClick={() => setExpanded(isOpen ? null : ins.name)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', width: '100%', background: 'none', border: 'none', padding: '0.85rem 1rem', cursor: 'pointer', textAlign: 'left', minHeight: 44 }}
                >
                  <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--acad-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Users size={22} aria-hidden="true" style={{ color: 'white' }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 800, fontSize: '0.9rem', color: '#111827' }}>{ins.name}</div>
                    <div style={{ fontSize: '0.72rem', color: '#4b5563' }}>
                      {t('instructors.course_count', { count: ins.courses.length })}
                    </div>
                  </div>
                  {isOpen
                    ? <ChevronUp size={18} aria-hidden="true" style={{ color: '#6b7280', flexShrink: 0 }} />
                    : <ChevronDown size={18} aria-hidden="true" style={{ color: '#6b7280', flexShrink: 0 }} />}
                </button>
                {isOpen && (
                  <div id={panelId} style={{ padding: '0 1rem 0.85rem', borderTop: '1px solid #f3f4f6' }}>
                    {ins.courses.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => onOpenCourse(c.slug)}
                        aria-label={localizedTitle(c, lang) || c.slug}
                        style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', width: '100%', background: 'none', border: 'none', padding: '0.55rem 0', cursor: 'pointer', textAlign: 'left', borderBottom: '1px solid #f9fafb', minHeight: 44 }}
                      >
                        <BookOpen size={16} aria-hidden="true" style={{ color: '#059669', flexShrink: 0 }} />
                        <span style={{ flex: 1, fontSize: '0.82rem', fontWeight: 600, color: '#111827' }}>
                          {localizedTitle(c, lang) || c.slug}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
