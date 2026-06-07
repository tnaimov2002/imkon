import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Heart, Shield, Clock, Search, Filter } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import '../social.css';

interface Campaign {
  id: string;
  title: string;
  description_md: string | null;
  goal_amount_uzs: number;
  raised_amount_uzs: number;
  category: string;
  is_verified: boolean;
  progress_pct: number;
  donor_count: number;
  expires_at: string;
}

const CATEGORIES: Record<string, { label: string; emoji: string; color: string }> = {
  medical: { label: 'Tibbiy', emoji: '🏥', color: '#f43f5e' },
  equipment: { label: 'Jihozlar', emoji: '♿', color: '#6366f1' },
  education: { label: "Ta'lim", emoji: '📚', color: '#0ea5e9' },
  housing: { label: 'Uy-joy', emoji: '🏠', color: '#f59e0b' },
};

function formatMoney(uzs: number): string {
  if (uzs >= 1_000_000) return (uzs / 1_000_000).toFixed(1) + ' mln';
  if (uzs >= 1_000) return (uzs / 1_000).toFixed(0) + ' ming';
  return uzs.toLocaleString();
}

function daysLeft(expiresAt: string): number {
  return Math.max(0, Math.ceil((new Date(expiresAt).getTime() - Date.now()) / 86_400_000));
}

interface Props {
  onBack: () => void;
}

export function CampaignsPage({ onBack }: Props) {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    setLoading(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase.from as any)('soc_campaigns')
      .select('*')
      .order('raised_amount_uzs', { ascending: false })
      .then(({ data }: { data: Campaign[] | null }) => {
        setCampaigns((data ?? []) as Campaign[]);
        setLoading(false);
      });
  }, []);

  const filtered = campaigns.filter((c) => {
    if (filter !== 'all' && c.category !== filter) return false;
    if (search && !c.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div style={{ maxWidth: 850, margin: '0 auto', padding: '2rem 1rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
        <button className="soc-types__back" onClick={onBack} aria-label="Orqaga">
          <ArrowLeft style={{ width: 18, height: 18 }} />
        </button>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#111827' }}>Xayriya kampaniyalar</h2>
          <p style={{ fontSize: '0.8125rem', color: '#6b7280' }}>{campaigns.length} ta faol kampaniya</p>
        </div>
      </div>

      {/* Search + Filter */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
          <Search style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, color: '#9ca3af' }} />
          <input
            className="soc-field__input"
            style={{ paddingLeft: 36 }}
            placeholder="Kampaniya qidirish..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="soc-radio-group">
          <div
            className={`soc-radio-item ${filter === 'all' ? 'soc-radio-item--selected' : ''}`}
            onClick={() => setFilter('all')}
            role="button" tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setFilter('all')}
          >
            Hammasi
          </div>
          {Object.entries(CATEGORIES).map(([key, { label, emoji }]) => (
            <div
              key={key}
              className={`soc-radio-item ${filter === key ? 'soc-radio-item--selected' : ''}`}
              onClick={() => setFilter(key)}
              role="button" tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setFilter(key)}
            >
              {emoji} {label}
            </div>
          ))}
        </div>
      </div>

      {/* Campaign list */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#6b7280' }}>
          <div style={{ width: 40, height: 40, margin: '0 auto 1rem', border: '3px solid #e5e7eb', borderTopColor: '#f59e0b', borderRadius: '50%', animation: 'soc-pulse 1s linear infinite' }} />
          Kampaniyalar yuklanmoqda...
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#6b7280' }}>
          <Heart style={{ width: 48, height: 48, margin: '0 auto 1rem', color: '#d1d5db' }} />
          <p style={{ fontWeight: 600 }}>Kampaniya topilmadi</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filtered.map((c) => {
            const cat = CATEGORIES[c.category];
            const days = daysLeft(c.expires_at);
            return (
              <div key={c.id} className="soc-vol-card" style={{ cursor: 'default' }}>
                {/* Top row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.375rem' }}>
                      <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#111827' }}>{c.title}</h3>
                      {c.is_verified && (
                        <span className="soc-badge soc-badge--verified">
                          <Shield style={{ width: 12, height: 12 }} /> Tasdiqlangan
                        </span>
                      )}
                    </div>
                    <span style={{
                      display: 'inline-flex', alignItems: 'center', gap: '0.25rem',
                      fontSize: '0.75rem', padding: '0.125rem 0.5rem', borderRadius: 6,
                      background: '#f3f4f6', color: '#4b5563',
                    }}>
                      {cat?.emoji} {cat?.label ?? c.category}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.75rem', color: '#9ca3af' }}>
                    <Clock style={{ width: 14, height: 14 }} />
                    {days} kun qoldi
                  </div>
                </div>

                {/* Description */}
                {c.description_md && (
                  <p style={{ fontSize: '0.875rem', color: '#4b5563', lineHeight: 1.6, marginBottom: '1rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {c.description_md}
                  </p>
                )}

                {/* Progress */}
                <div style={{ marginBottom: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.375rem' }}>
                    <span style={{ fontWeight: 700, color: '#111827' }}>{formatMoney(c.raised_amount_uzs)} so'm</span>
                    <span style={{ color: '#9ca3af' }}>maqsad: {formatMoney(c.goal_amount_uzs)}</span>
                  </div>
                  <div style={{ height: 10, background: '#f3f4f6', borderRadius: 5, overflow: 'hidden' }}>
                    <div style={{
                      height: '100%', borderRadius: 5, transition: 'width 0.5s',
                      width: `${Math.min(c.progress_pct, 100)}%`,
                      background: `linear-gradient(90deg, ${cat?.color ?? '#f59e0b'}, ${cat?.color ?? '#d97706'})`,
                    }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#9ca3af', marginTop: '0.25rem' }}>
                    <span>{c.progress_pct}% yig'ildi</span>
                    <span>{c.donor_count} homiy</span>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="soc-btn soc-btn--primary soc-btn--sm" style={{ flex: 1, background: `linear-gradient(135deg, ${cat?.color ?? '#f59e0b'}, ${cat?.color ?? '#d97706'})` }}>
                    <Heart style={{ width: 16, height: 16 }} /> Homiylik qilish
                  </button>
                  <button className="soc-btn soc-btn--secondary soc-btn--sm">
                    Batafsil
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
