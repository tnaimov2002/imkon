import { useState, useCallback } from 'react';
import { DocumentsLanding } from './DocumentsLanding';
import { FormTemplateLibrary } from './FormTemplateLibrary';
import { FormFillFlow } from './FormFillFlow';
import { MyForms } from './MyForms';
import { FormUploadAnalyze } from './FormUploadAnalyze';
import { CertificateLibrary } from './CertificateLibrary';
import { DigitalSignatures } from './DigitalSignatures';
import { useVoiceCommands } from '@/features/voice-first/useVoiceCommands';
import type { VoiceCommand } from '@imkon/voice-first';
import './documents.css';

type Screen = 'landing' | 'templates' | 'fill' | 'my-forms' | 'upload' | 'certificates' | 'signatures';

const DOC_COMMANDS: VoiceCommand[] = [
  { id: 'doc-templates', patterns: ['shablonlar', 'arizalar', 'formalar'], keywords: ['shablonlar', 'arizalar'], intentType: 'navigate', defaultTarget: 'templates', activeRoutes: ['/dashboard/documents*'], description: 'Ariza shablonlari', emoji: '📋', category: 'navigation', priority: 9 },
  { id: 'doc-my', patterns: ['mening', 'arizalarim', 'hujjatlarim'], keywords: ['mening', 'arizalarim'], intentType: 'navigate', defaultTarget: 'my-forms', activeRoutes: ['/dashboard/documents*'], description: 'Mening arizalarim', emoji: '📁', category: 'navigation', priority: 8 },
  { id: 'doc-cert', patterns: ['sertifikat', 'guvohnoma'], keywords: ['sertifikat'], intentType: 'navigate', defaultTarget: 'certificates', activeRoutes: ['/dashboard/documents*'], description: 'Sertifikatlar', emoji: '🏅', category: 'navigation', priority: 7 },
];

export function DocumentsPage() {
  const [screen, setScreen] = useState<Screen>('landing');
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  useVoiceCommands(DOC_COMMANDS, '/dashboard/documents');
  const go = useCallback((s: Screen) => () => setScreen(s), []);

  const handleSelectTemplate = (id: string) => { setSelectedTemplate(id); setScreen('fill'); };

  switch (screen) {
    case 'landing': return <DocumentsLanding onGoTemplates={go('templates')} onGoMyForms={go('my-forms')} onGoUpload={go('upload')} onGoCertificates={go('certificates')} onGoSignatures={go('signatures')} onSelectTemplate={handleSelectTemplate} />;
    case 'templates': return <FormTemplateLibrary onBack={go('landing')} onSelectTemplate={handleSelectTemplate} />;
    case 'fill': return <FormFillFlow onBack={go('templates')} templateId={selectedTemplate} onViewForms={go('my-forms')} />;
    case 'my-forms': return <MyForms onBack={go('landing')} />;
    case 'upload': return <FormUploadAnalyze onBack={go('landing')} />;
    case 'certificates': return <CertificateLibrary onBack={go('landing')} />;
    case 'signatures': return <DigitalSignatures onBack={go('landing')} />;
    default: return null;
  }
}
