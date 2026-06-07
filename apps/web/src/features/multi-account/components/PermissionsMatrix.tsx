/**
 * PermissionsMatrix — an informational reference of which actions each delegation
 * scope conveys. Clearly labelled as a guide (not live per-grant policy). Every
 * cell carries an explicit text alternative (aria-label + visually-hidden text)
 * so allow/deny is never conveyed by colour or icon alone (WCAG 1.4.1 / 1.1.1).
 */
import { useTranslation } from 'react-i18next';
import { Lock, Check, Minus, Info } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import type { DelegationScope } from '../lib/multiAccountApi';

type ActionKey = 'view_documents' | 'view_medical' | 'view_financial' | 'edit_profile' | 'full_control';

const ACTIONS: ActionKey[] = ['view_documents', 'view_medical', 'view_financial', 'edit_profile', 'full_control'];
const SCOPES: DelegationScope[] = ['documents', 'medical', 'financial', 'full'];

/** Which actions each scope grants — the honest mapping the backend enforces. */
const SCOPE_GRANTS: Record<DelegationScope, Record<ActionKey, boolean>> = {
  documents: { view_documents: true, view_medical: false, view_financial: false, edit_profile: false, full_control: false },
  medical: { view_documents: false, view_medical: true, view_financial: false, edit_profile: false, full_control: false },
  financial: { view_documents: false, view_medical: false, view_financial: true, edit_profile: false, full_control: false },
  full: { view_documents: true, view_medical: true, view_financial: true, edit_profile: true, full_control: true },
};

export function PermissionsMatrix({ headingId }: { headingId: string }) {
  const { t } = useTranslation('multi-account');

  return (
    <Card as="article">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-indigo-50">
            <Lock className="h-5 w-5 text-indigo-600" aria-hidden="true" />
          </div>
          <div>
            <h2 id={headingId} className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('matrix.title')}</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('matrix.subtitle')}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-3 flex items-start gap-2 p-2 rounded-lg bg-blue-50">
          <Info className="h-4 w-4 text-blue-600 mt-0.5 shrink-0" aria-hidden="true" />
          <p className="text-xs text-blue-800">{t('matrix.infoNote')}</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <caption className="sr-only">{t('matrix.subtitle')}</caption>
            <thead>
              <tr>
                <th scope="col" className="text-left p-2 font-semibold" style={{ color: 'var(--theme-text)' }}>
                  {t('matrix.action')}
                </th>
                {SCOPES.map((scope) => (
                  <th key={scope} scope="col" className="text-center p-2 font-semibold" style={{ color: 'var(--theme-text)' }}>
                    {t(`scope.${scope}.label`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ACTIONS.map((action) => (
                <tr key={action} className="border-t" style={{ borderColor: 'var(--theme-border-light)' }}>
                  <th scope="row" className="p-2 text-left font-normal" style={{ color: 'var(--theme-text-secondary)' }}>
                    {t(`matrix.actions.${action}`)}
                  </th>
                  {SCOPES.map((scope) => {
                    const allowed = SCOPE_GRANTS[scope][action];
                    const label = allowed ? t('matrix.allowed') : t('matrix.denied');
                    const cellDesc = `${t(`matrix.actions.${action}`)} — ${t(`scope.${scope}.label`)}: ${label}`;
                    return (
                      <td key={scope} className="text-center p-2">
                        <span className="inline-flex items-center justify-center" role="img" aria-label={cellDesc}>
                          {allowed ? (
                            <Check className="h-4 w-4 text-green-600" aria-hidden="true" />
                          ) : (
                            <Minus className="h-4 w-4 text-gray-400" aria-hidden="true" />
                          )}
                          <span className="sr-only">{label}</span>
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
