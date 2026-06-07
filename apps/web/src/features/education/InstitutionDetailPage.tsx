/**
 * InstitutionDetailPage — Full institution detail with courses, instructors, accessibility audit, reviews.
 */
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, GraduationCap, Star, MapPin, Users, Clock,
  Globe, Phone, Mail, CheckCircle, XCircle, AlertCircle,
  BookOpen, Award, Loader2, Shield, ExternalLink,
} from 'lucide-react';
import type { InstitutionDetail, CourseCard } from './educationApi';
import * as api from './educationApi';

interface InstitutionDetailPageProps {
  slug: string;
  onBack: () => void;
  onViewCourse: (courseSlug: string) => void;
}

type Tab = 'overview' | 'courses' | 'accessibility' | 'reviews';

export function InstitutionDetailPage({ slug, onBack, onViewCourse }: InstitutionDetailPageProps) {
  const { t } = useTranslation('education');
  const [inst, setInst] = useState<InstitutionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('overview');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const data = await api.getInstitutionBySlug(slug);
        if (!cancelled) setInst(data);
      } catch (err) {
        console.error('Failed to load institution:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [slug]);

  if (loading) {
    return (
      <div className="edu-loading">
        <Loader2 className="edu-loading__spinner" />
      </div>
    );
  }

  if (!inst) {
    return (
      <div className="edu-catalog__empty">
        <GraduationCap size={48} style={{ color: '#cbd5e1' }} />
        <p>Maskan topilmadi</p>
        <button className="edu-btn edu-btn--outline" onClick={onBack}>
          <ArrowLeft size={16} /> {t('institutions.title')}
        </button>
      </div>
    );
  }

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: 'overview', label: t('institution_detail.overview') },
    { id: 'courses', label: t('institution_detail.courses'), count: inst.courses?.length ?? 0 },
    { id: 'accessibility', label: t('institution_detail.accessibility') },
    { id: 'reviews_tab' as Tab, label: t('institution_detail.reviews_tab'), count: inst.reviews?.length ?? 0 },
  ];

  return (
    <div className="edu-detail" style={{ maxWidth: 900 }}>
      {/* Breadcrumb */}
      <button className="edu-btn edu-btn--ghost" onClick={onBack} style={{ marginBottom: 16 }}>
        <ArrowLeft size={16} /> {t('institutions.title')}
      </button>

      {/* Hero */}
      <div className="edu-detail__hero">
        <div className="edu-detail__hero-content">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
            <span className="edu-inst-card__type">{t(`institutions.${inst.type}`)}</span>
            {inst.is_verified && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '.75rem', fontWeight: 700, color: '#059669', background: '#ecfdf5', padding: '3px 10px', borderRadius: 100 }}>
                <CheckCircle size={12} /> {t('institutions.verified')}
              </span>
            )}
            {inst.free_for_pwd && (
              <span className="edu-inst-card__free-badge">PWD uchun bepul</span>
            )}
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fff', margin: '0 0 8px' }}>{inst.name_uz}</h1>
          {inst.name_en && (
            <p style={{ fontSize: '.875rem', color: 'rgba(255,255,255,.7)', margin: '0 0 16px' }}>{inst.name_en}</p>
          )}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, fontSize: '.875rem', color: 'rgba(255,255,255,.8)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={14} /> {inst.city}, {inst.region}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Star size={14} style={{ color: '#fbbf24' }} /> {Number(inst.rating).toFixed(1)} ({inst.review_count} sharh)</span>
            {inst.student_count && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Users size={14} /> {inst.student_count.toLocaleString()} talaba</span>}
            {inst.founded_year && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={14} /> {inst.founded_year} yildan</span>}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="edu-detail__tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`edu-detail__tab ${activeTab === tab.id ? 'edu-detail__tab--active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
            {tab.count !== undefined && tab.count > 0 && (
              <span className="edu-detail__tab-count">{tab.count}</span>
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="edu-detail__content">
        {activeTab === 'overview' && <OverviewTab inst={inst} t={t} />}
        {activeTab === 'courses' && <CoursesTab courses={inst.courses} onViewCourse={onViewCourse} t={t} />}
        {activeTab === 'accessibility' && <AccessibilityTab inst={inst} t={t} />}
        {activeTab === ('reviews_tab' as Tab) && <ReviewsTab reviews={inst.reviews} t={t} />}
      </div>
    </div>
  );
}

/* ─── Overview Tab ──────────────────────── */

function OverviewTab({ inst, t }: { inst: InstitutionDetail; t: (k: string) => string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {inst.description_uz && (
        <div className="edu-detail__section">
          <p style={{ fontSize: '.9375rem', color: '#334155', lineHeight: 1.7, margin: 0 }}>{inst.description_uz}</p>
        </div>
      )}

      {/* Quick Info */}
      <div className="edu-detail__section" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
        {inst.specializations && inst.specializations.length > 0 && (
          <div>
            <h3 style={{ fontSize: '.8125rem', fontWeight: 600, color: '#94a3b8', margin: '0 0 8px' }}>{t('institution_detail.specializations')}</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {inst.specializations.map(s => (
                <span key={s} className="edu-career-card__skill">{s}</span>
              ))}
            </div>
          </div>
        )}
        {inst.formats && inst.formats.length > 0 && (
          <div>
            <h3 style={{ fontSize: '.8125rem', fontWeight: 600, color: '#94a3b8', margin: '0 0 8px' }}>{t('institution_detail.formats')}</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {inst.formats.map(f => (
                <span key={f} className="edu-career-card__skill" style={{ background: '#f0f9ff', color: '#0284c7' }}>
                  {f === 'in_person' ? '🏫 Akademik' : f === 'online' ? '💻 Onlayn' : '🔄 Aralash'}
                </span>
              ))}
            </div>
          </div>
        )}
        {inst.languages_of_instruction && (
          <div>
            <h3 style={{ fontSize: '.8125rem', fontWeight: 600, color: '#94a3b8', margin: '0 0 8px' }}>{t('institution_detail.languages')}</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {inst.languages_of_instruction.map(l => (
                <span key={l} className="edu-career-card__skill" style={{ background: '#fefce8', color: '#a16207' }}>
                  {l === 'uz' ? "🇺🇿 O'zbekcha" : l === 'ru' ? '🇷🇺 Русский' : l === 'en' ? '🇬🇧 English' : l === 'ko' ? '🇰🇷 한국어' : l}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Contact */}
      <div className="edu-detail__section">
        <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 12px' }}>{t('institution_detail.contact')}</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {inst.website && (
            <a href={inst.website} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--edu-primary)', fontSize: '.875rem', textDecoration: 'none' }}>
              <Globe size={16} /> {inst.website} <ExternalLink size={12} />
            </a>
          )}
          {inst.phones && typeof inst.phones === 'object' && Object.entries(inst.phones).map(([key, val]) => (
            <a key={key} href={`tel:${val}`} style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#334155', fontSize: '.875rem', textDecoration: 'none' }}>
              <Phone size={16} style={{ color: '#059669' }} /> {val as string}
            </a>
          ))}
          {inst.emails && typeof inst.emails === 'object' && Object.entries(inst.emails).map(([key, val]) => (
            <a key={key} href={`mailto:${val}`} style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#334155', fontSize: '.875rem', textDecoration: 'none' }}>
              <Mail size={16} style={{ color: '#0284c7' }} /> {val as string}
            </a>
          ))}
          {inst.address_line && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#334155', fontSize: '.875rem' }}>
              <MapPin size={16} style={{ color: '#d97706' }} /> {inst.address_line}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Courses Tab ──────────────────────── */

function CoursesTab({ courses, onViewCourse, t }: { courses: CourseCard[]; onViewCourse: (slug: string) => void; t: (k: string) => string }) {
  if (!courses || courses.length === 0) {
    return <p style={{ textAlign: 'center', padding: 40, color: '#94a3b8' }}>{t('institution_detail.no_courses')}</p>;
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 }}>
      {courses.map(course => (
        <Link
          key={course.id}
          to={`/dashboard/education/${course.slug}`}
          style={{ textDecoration: 'none' }}
          onClick={(e) => { e.preventDefault(); onViewCourse(course.slug); }}
        >
          <div className="edu-course-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
              <span className={`edu-course-card__level edu-course-card__level--${course.level}`}>
                {course.level === 'beginner' ? "Boshlang'ich" : course.level === 'intermediate' ? "O'rta" : "Ilg'or"}
              </span>
              <span style={{ fontSize: '.75rem', color: '#64748b' }}>{course.category}</span>
            </div>
            <h3 className="edu-course-card__title">{course.title_uz}</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: '.75rem', color: '#94a3b8', marginTop: 8 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Clock size={12} /> {course.duration_hours} soat</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Users size={12} /> {course.enrolled_count}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Star size={12} style={{ color: '#f59e0b' }} /> {Number(course.rating).toFixed(1)}</span>
            </div>
            {course.is_free_for_pwd && (
              <span className="edu-inst-card__free-badge" style={{ marginTop: 8 }}>PWD uchun bepul</span>
            )}
          </div>
        </Link>
      ))}
    </div>
  );
}

/* ─── Accessibility Tab ──────────────────── */

function AccessibilityTab({ inst, t }: { inst: InstitutionDetail; t: (k: string) => string }) {
  const audit = inst.accessibility_audit;
  if (!audit) {
    return (
      <div style={{ textAlign: 'center', padding: 40 }}>
        <Shield size={48} style={{ color: '#cbd5e1', marginBottom: 16 }} />
        <p style={{ color: '#94a3b8' }}>Accessibility audit ma'lumotlari hali kiritilmagan</p>
      </div>
    );
  }

  const sections = [
    { key: 'physical', title: t('institution_detail.physical_access'), icon: '♿', items: [
      { key: 'wheelchair_entrance', label: t('institution_detail.wheelchair') },
      { key: 'elevators', label: t('institution_detail.elevators') },
      { key: 'accessible_bathrooms', label: t('institution_detail.accessible_bathrooms') },
      { key: 'ramps', label: t('institution_detail.ramps') },
    ]},
    { key: 'sensory', title: t('institution_detail.sensory_access'), icon: '👁️', items: [
      { key: 'sign_language', label: t('institution_detail.sign_language') },
      { key: 'braille_signage', label: t('institution_detail.braille') },
      { key: 'quiet_spaces', label: t('institution_detail.quiet_spaces') },
    ]},
    { key: 'tech', title: t('institution_detail.tech_access'), icon: '💻', items: [
      { key: 'screen_reader_computers', label: t('institution_detail.screen_readers') },
      { key: 'captioned_lectures', label: t('institution_detail.captioned') },
    ]},
    { key: 'pedagogical', title: t('institution_detail.pedagogy_access'), icon: '📚', items: [
      { key: 'extended_test_time', label: t('institution_detail.extended_time') },
      { key: 'alternative_assessments', label: t('institution_detail.alt_assessments') },
      { key: 'flexible_attendance', label: t('institution_detail.flexible_attendance') },
    ]},
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {inst.accessibility_score !== undefined && inst.accessibility_score !== null && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: 20, background: 'linear-gradient(135deg, #eef2ff, #f5f3ff)', borderRadius: 12, border: '1px solid #c7d2fe' }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: getScoreColor(inst.accessibility_score), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', fontWeight: 800, color: '#fff' }}>
            {inst.accessibility_score}
          </div>
          <div>
            <p style={{ fontWeight: 700, fontSize: '1rem', margin: '0 0 4px', color: '#1e293b' }}>Moslashuvchanlik bali</p>
            <p style={{ fontSize: '.8125rem', margin: 0, color: '#64748b' }}>100 ballik shkala bo'yicha</p>
          </div>
        </div>
      )}

      {sections.map(section => {
        const sectionData = (audit as Record<string, Record<string, unknown>>)[section.key];
        if (!sectionData) return null;

        return (
          <div key={section.key} className="edu-detail__section">
            <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>{section.icon}</span>
              {section.title}
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
              {section.items.map(item => {
                const value = sectionData[item.key];
                return (
                  <div key={item.key} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: '#f8fafc', borderRadius: 8 }}>
                    {renderAccessValue(value)}
                    <span style={{ fontSize: '.8125rem', color: '#334155' }}>{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function renderAccessValue(value: unknown) {
  if (value === true || value === 'always') {
    return <CheckCircle size={16} style={{ color: '#059669', flexShrink: 0 }} />;
  }
  if (value === false || value === 'no') {
    return <XCircle size={16} style={{ color: '#dc2626', flexShrink: 0 }} />;
  }
  if (value === 'partial' || value === 'on_request') {
    return <AlertCircle size={16} style={{ color: '#d97706', flexShrink: 0 }} />;
  }
  return <span style={{ width: 16, height: 16, display: 'inline-block', flexShrink: 0 }}>—</span>;
}

function getScoreColor(score: number): string {
  if (score >= 70) return 'linear-gradient(135deg, #059669, #10b981)';
  if (score >= 40) return 'linear-gradient(135deg, #d97706, #f59e0b)';
  return 'linear-gradient(135deg, #dc2626, #ef4444)';
}

/* ─── Reviews Tab ──────────────────────── */

function ReviewsTab({ reviews, t }: { reviews: InstitutionDetail['reviews']; t: (k: string) => string }) {
  if (!reviews?.length) {
    return <p style={{ textAlign: 'center', padding: 40, color: '#94a3b8' }}>{t('institution_detail.no_reviews')}</p>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {reviews.map(review => (
        <div key={review.id} style={{ background: '#f8fafc', borderRadius: 12, padding: 18, border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            {[1,2,3,4,5].map(s => (
              <Star key={s} size={14} style={{ color: s <= review.rating ? '#f59e0b' : '#e2e8f0' }} fill={s <= review.rating ? '#f59e0b' : 'none'} />
            ))}
            {review.student_status && (
              <span style={{ fontSize: '.6875rem', color: '#64748b', background: '#f1f5f9', padding: '2px 8px', borderRadius: 100 }}>
                {review.student_status === 'current' ? 'Talaba' : review.student_status === 'alumni' ? 'Bitiruvchi' : 'Abituriyent'}
              </span>
            )}
            <span style={{ fontSize: '.75rem', color: '#94a3b8', marginLeft: 'auto' }}>
              {new Date(review.created_at).toLocaleDateString()}
            </span>
          </div>
          {review.review_text && (
            <p style={{ fontSize: '.875rem', color: '#334155', lineHeight: 1.6, margin: 0 }}>{review.review_text}</p>
          )}
        </div>
      ))}
    </div>
  );
}
