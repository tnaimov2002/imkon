/**
 * FamilyMembersSection — real family members read from public.family_members
 * (user-scoped via RLS). Management lives in the family/parenting surface, so we
 * link there honestly rather than re-implementing CRUD. Loading / error-retry /
 * empty states are explicit. No fabricated members.
 */
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Heart, ArrowRight, Phone } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { fetchFamilyMembers, type FamilyMemberRow } from '../lib/multiAccountApi';

interface FamilyMembersSectionProps {
  userId: string;
  headingId: string;
}

export function FamilyMembersSection({ userId, headingId }: FamilyMembersSectionProps) {
  const { t } = useTranslation('multi-account');

  const [rows, setRows] = useState<FamilyMemberRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [pendingConfig, setPendingConfig] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    setPendingConfig(false);
    const res = await fetchFamilyMembers(userId);
    if (res.backendMissing) {
      setPendingConfig(true);
    } else if (res.error) {
      setError(true);
    }
    setRows(res.data);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <Card as="article">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-rose-50">
            <Heart className="h-5 w-5 text-rose-600" aria-hidden="true" />
          </div>
          <div>
            <h2 id={headingId} className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('family.title')}</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('family.subtitle')}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading && <Skeleton className="h-20" label={t('page.loading')} />}

        {!loading && (pendingConfig || (!error && rows.length === 0)) && (
          <p className="text-sm text-center py-6" style={{ color: 'var(--theme-text-muted)' }}>{t('family.empty')}</p>
        )}

        {!loading && !pendingConfig && error && (
          <div role="alert" className="text-center py-6">
            <p className="text-sm mb-3" style={{ color: 'var(--theme-text-secondary)' }}>{t('family.loadError')}</p>
            <Button variant="outline" onClick={() => void load()}>{t('family.retry')}</Button>
          </div>
        )}

        {!loading && !pendingConfig && !error && rows.length > 0 && (
          <ul className="space-y-2 list-none m-0 p-0 mb-4">
            {rows.map((m) => (
              <li key={m.id} className="flex items-center gap-3 p-3 rounded-lg border" style={{ borderColor: 'var(--theme-border)' }}>
                <div className="w-9 h-9 rounded-full bg-rose-100 flex items-center justify-center text-sm font-bold text-rose-700" aria-hidden="true">
                  {m.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate" style={{ color: 'var(--theme-text)' }}>{m.name}</div>
                  <div className="text-xs flex items-center gap-2 flex-wrap" style={{ color: 'var(--theme-text-muted)' }}>
                    {m.relationship && <span>{m.relationship}</span>}
                    {m.phone && (
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3 w-3" aria-hidden="true" /> {m.phone}
                      </span>
                    )}
                  </div>
                </div>
                {m.is_primary_contact && <Badge variant="success" size="sm">{t('family.primaryContact')}</Badge>}
              </li>
            ))}
          </ul>
        )}

        <Link
          to="/dashboard/parenting"
          className="inline-flex items-center gap-1 text-sm font-medium text-[#0050b3] underline-offset-4 hover:underline min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] rounded"
        >
          {t('family.manageHint')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </CardContent>
    </Card>
  );
}
