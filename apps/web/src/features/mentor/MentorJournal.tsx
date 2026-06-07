/**
 * MentorJournal — Personal reflection journal with entries
 */
import { useState, useCallback } from 'react';
import { ArrowLeft, Plus, BookOpen, Calendar, X, Check, Heart, Sparkles } from 'lucide-react';

interface MentorJournalProps {
  onBack: () => void;
}

interface JournalEntry {
  id: string;
  date: string;
  title: string;
  content: string;
  mood: string;
  tags: string[];
  aiResponse?: string;
}

const DEMO_ENTRIES: JournalEntry[] = [
  {
    id: '1', date: '2026-04-21', title: "Yangi umid",
    content: "Bugun birinchi marta yangi protez bilan yurdim. Odatlanish qiyin, lekin har qadam — g'alaba. Shifokor aytdi: 2 haftada to'liq odatlanaman.",
    mood: '😊', tags: ["Sog'liq", "G'alaba"],
    aiResponse: "Bu ajoyib qadam! Har bir harakatingiz kuch beradi. Shifokorning tavsiyalariga amal qiling va 2 haftalik rejangizni bosqichlarga bo'ling.",
  },
  {
    id: '2', date: '2026-04-19', title: 'Sport mashqi boshladim',
    content: "Nogironlar uchun sport klubi bor ekan. Bugun birinchi marta qatnashdim. Juda yoqdi. Yangi odamlar bilan tanishtim.",
    mood: '🤩', tags: ['Sport', 'Ijtimoiy'],
    aiResponse: "Sport ham jimoniy, ham ruhiy salomatlik uchun ajoyib. Har haftasiga kamida 2-3 marta qatnashni maqsad qilib qo'ying.",
  },
  {
    id: '3', date: '2026-04-17', title: 'Oyoq qiyin bo\'ldi',
    content: "Bugun oyoq og'ridi. Tushkunlikka tushdim. Lekin kechga yaqin yaxshilanib qoldi. Ertaga yaxshiroq bo'ladi degan umid bor.",
    mood: '😕', tags: ["Og'riq", "Ruhiy holat"],
    aiResponse: "Og'riqli kunlar bo'lishi tabiiy. Ammo siz kuchli inson ekanligingizni isbotlamoqdasiz. Og'riq kuchaysa, shifokoringizga murojaat qiling.",
  },
];

export function MentorJournal({ onBack }: MentorJournalProps) {
  const [entries, setEntries] = useState(DEMO_ENTRIES);
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [selectedEntry, setSelectedEntry] = useState<string | null>(null);

  const addEntry = useCallback(() => {
    if (!newTitle.trim() || !newContent.trim()) return;
    const entry: JournalEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0] ?? '',
      title: newTitle.trim(),
      content: newContent.trim(),
      mood: '😊',
      tags: [],
    };
    setEntries((prev) => [entry, ...prev]);
    setNewTitle('');
    setNewContent('');
    setShowAdd(false);
  }, [newTitle, newContent]);

  const expandedEntry = selectedEntry ? entries.find((e) => e.id === selectedEntry) : null;

  return (
    <div className="mentor-journal">
      <div className="mentor-section-header">
        <button className="mentor-back-btn" onClick={onBack} aria-label="Orqaga">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="mentor-section-title">Kundalik jurnal</h1>
          <p className="mentor-section-subtitle">{entries.length} yozuv</p>
        </div>
        <button className="mentor-btn mentor-btn--primary" onClick={() => setShowAdd(true)}>
          <Plus className="h-4 w-4" /> Yangi yozuv
        </button>
      </div>

      {/* Entries Timeline */}
      <div className="mentor-journal__timeline">
        {entries.map((entry) => (
          <div
            key={entry.id}
            className={`mentor-journal-entry ${selectedEntry === entry.id ? 'mentor-journal-entry--expanded' : ''}`}
            onClick={() => setSelectedEntry(selectedEntry === entry.id ? null : entry.id)}
          >
            <div className="mentor-journal-entry__dot" />
            <div className="mentor-journal-entry__card">
              <div className="mentor-journal-entry__header">
                <span className="mentor-journal-entry__mood">{entry.mood}</span>
                <h3 className="mentor-journal-entry__title">{entry.title}</h3>
                <span className="mentor-journal-entry__date">
                  <Calendar className="h-3.5 w-3.5" /> {entry.date}
                </span>
              </div>
              <p className="mentor-journal-entry__preview">
                {selectedEntry === entry.id ? entry.content : entry.content.slice(0, 100) + '...'}
              </p>
              {entry.tags.length > 0 && (
                <div className="mentor-journal-entry__tags">
                  {entry.tags.map((tag) => (
                    <span key={tag} className="mentor-journal-tag">{tag}</span>
                  ))}
                </div>
              )}
              {/* AI Response */}
              {selectedEntry === entry.id && entry.aiResponse && (
                <div className="mentor-journal-entry__ai">
                  <div className="mentor-journal-entry__ai-header">
                    <Sparkles className="h-4 w-4" />
                    <span>Mentor AI tavsiyasi</span>
                  </div>
                  <p>{entry.aiResponse}</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add Entry Modal */}
      {showAdd && (
        <div className="mentor-modal-backdrop" onClick={() => setShowAdd(false)}>
          <div className="mentor-modal" onClick={(e) => e.stopPropagation()} role="dialog">
            <div className="mentor-modal__header">
              <h2>Yangi jurnal yozuvi</h2>
              <button onClick={() => setShowAdd(false)}><X className="h-5 w-5" /></button>
            </div>
            <div className="mentor-modal__body">
              <div className="mentor-form-group">
                <label>Sarlavha</label>
                <input type="text" className="mentor-input" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Bugun nima haqida yozasiz?" autoFocus />
              </div>
              <div className="mentor-form-group">
                <label>Matn</label>
                <textarea className="mentor-textarea" value={newContent} onChange={(e) => setNewContent(e.target.value)} placeholder="Fikrlaringiz, his-tuyg'ularingiz, tajribalaringiz..." rows={6} />
              </div>
            </div>
            <div className="mentor-modal__footer">
              <button className="mentor-btn mentor-btn--outline" onClick={() => setShowAdd(false)}>Bekor qilish</button>
              <button className="mentor-btn mentor-btn--primary" onClick={addEntry} disabled={!newTitle.trim() || !newContent.trim()}>
                <BookOpen className="h-4 w-4" /> Saqlash
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
