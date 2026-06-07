/**
 * FamilyCalendar — Shared family calendar with events and reminders
 */
import { useState, useCallback } from 'react';
import { ArrowLeft, Plus, ChevronLeft, ChevronRight, Clock, MapPin, X, Check, Calendar as CalendarIcon } from 'lucide-react';

interface FamilyCalendarProps {
  onBack: () => void;
}

interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  type: 'medical' | 'education' | 'government' | 'family' | 'other';
  location?: string;
  assignee?: string;
  reminder: boolean;
}

const EVENT_TYPES = {
  medical: { label: 'Tibbiy', color: '#ef4444', emoji: '🏥' },
  education: { label: "Ta'lim", color: '#3b82f6', emoji: '📚' },
  government: { label: 'Davlat', color: '#8b5cf6', emoji: '🏛️' },
  family: { label: 'Oilaviy', color: '#16a34a', emoji: '👪' },
  other: { label: 'Boshqa', color: '#6b7280', emoji: '📌' },
};

const DEMO_EVENTS: CalendarEvent[] = [
  {
    id: '1',
    title: 'Shifokor qabuli — Dr. Karimov',
    date: '2026-04-24',
    time: '10:00',
    type: 'medical',
    location: 'Shahar poliklinikasi, 3-xona',
    assignee: 'Tohir',
    reminder: true,
  },
  {
    id: '2',
    title: "Maktab yig'ilishi",
    date: '2026-04-25',
    time: '14:00',
    type: 'education',
    location: '12-maktab',
    assignee: 'Nodira',
    reminder: true,
  },
  {
    id: '3',
    title: 'Pensiya hujjatlari topshirish',
    date: '2026-04-28',
    time: '09:00',
    type: 'government',
    location: 'Tuman XTMK',
    reminder: true,
  },
  {
    id: '4',
    title: 'Oilaviy tushlik',
    date: '2026-04-27',
    time: '13:00',
    type: 'family',
    reminder: false,
  },
];

const DAYS = ["Du", "Se", "Cho", "Pa", "Ju", "Sha", "Ya"];
const MONTHS = [
  "Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun",
  "Iyul", "Avgust", "Sentabr", "Oktabr", "Noyabr", "Dekabr",
];

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number): number {
  const day = new Date(year, month, 1).getDay();
  return day === 0 ? 6 : day - 1; // Monday = 0
}

export function FamilyCalendar({ onBack }: FamilyCalendarProps) {
  const now = new Date();
  const [currentYear, setCurrentYear] = useState(now.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(now.getMonth());
  const [events, setEvents] = useState<CalendarEvent[]>(DEMO_EVENTS);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showAddEvent, setShowAddEvent] = useState(false);

  // New event form
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  const [newType, setNewType] = useState<CalendarEvent['type']>('other');
  const [newLocation, setNewLocation] = useState('');

  const prevMonth = useCallback(() => {
    if (currentMonth === 0) {
      setCurrentYear((y) => y - 1);
      setCurrentMonth(11);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  }, [currentMonth]);

  const nextMonth = useCallback(() => {
    if (currentMonth === 11) {
      setCurrentYear((y) => y + 1);
      setCurrentMonth(0);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  }, [currentMonth]);

  const handleAddEvent = useCallback(() => {
    if (!newTitle.trim() || !newDate) return;
    const event: CalendarEvent = {
      id: Date.now().toString(),
      title: newTitle.trim(),
      date: newDate,
      time: newTime || '09:00',
      type: newType,
      ...(newLocation ? { location: newLocation } : {}),
      reminder: true,
    };
    setEvents((prev) => [...prev, event]);
    setNewTitle('');
    setNewDate('');
    setNewTime('');
    setNewType('other');
    setNewLocation('');
    setShowAddEvent(false);
  }, [newTitle, newDate, newTime, newType, newLocation]);

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const getEventsForDate = (dateStr: string) => events.filter((e) => e.date === dateStr);

  const selectedEvents = selectedDate ? getEventsForDate(selectedDate) : [];
  const upcomingEvents = events
    .filter((e) => e.date >= todayStr)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5);

  return (
    <div className="oila-calendar">
      {/* Header */}
      <div className="oila-section-header">
        <button className="oila-back-btn" onClick={onBack} aria-label="Orqaga">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="oila-section-title">Oila taqvimi</h1>
          <p className="oila-section-subtitle">Barcha muhim sanalar bir joyda</p>
        </div>
        <button className="oila-btn oila-btn--primary" onClick={() => setShowAddEvent(true)}>
          <Plus className="h-4 w-4" />
          Voqea qo'shish
        </button>
      </div>

      <div className="oila-calendar__layout">
        {/* Calendar Grid */}
        <div className="oila-calendar__grid-wrapper">
          <div className="oila-calendar__nav">
            <button onClick={prevMonth} aria-label="Oldingi oy">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <h2 className="oila-calendar__month-label">
              {MONTHS[currentMonth]} {currentYear}
            </h2>
            <button onClick={nextMonth} aria-label="Keyingi oy">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <div className="oila-calendar__day-names">
            {DAYS.map((d) => (
              <div key={d} className="oila-calendar__day-name">{d}</div>
            ))}
          </div>

          <div className="oila-calendar__days">
            {/* Empty cells before first day */}
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} className="oila-calendar__day oila-calendar__day--empty" />
            ))}

            {/* Day cells */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const dayEvents = getEventsForDate(dateStr);
              const isToday = dateStr === todayStr;
              const isSelected = dateStr === selectedDate;

              return (
                <button
                  key={day}
                  className={`oila-calendar__day ${isToday ? 'oila-calendar__day--today' : ''} ${isSelected ? 'oila-calendar__day--selected' : ''} ${dayEvents.length > 0 ? 'oila-calendar__day--has-events' : ''}`}
                  onClick={() => setSelectedDate(dateStr)}
                  aria-label={`${day} ${MONTHS[currentMonth]}, ${dayEvents.length} voqea`}
                >
                  <span className="oila-calendar__day-number">{day}</span>
                  {dayEvents.length > 0 && (
                    <div className="oila-calendar__day-dots">
                      {dayEvents.slice(0, 3).map((e) => (
                        <span
                          key={e.id}
                          className="oila-calendar__dot"
                          style={{ backgroundColor: EVENT_TYPES[e.type].color }}
                        />
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Event type legend */}
          <div className="oila-calendar__legend">
            {Object.entries(EVENT_TYPES).map(([key, config]) => (
              <div key={key} className="oila-calendar__legend-item">
                <span className="oila-calendar__legend-dot" style={{ backgroundColor: config.color }} />
                {config.label}
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar — selected date events or upcoming */}
        <div className="oila-calendar__sidebar">
          <h3 className="oila-calendar__sidebar-title">
            {selectedDate
              ? `${Number(selectedDate.split('-')[2])} ${MONTHS[Number(selectedDate.split('-')[1]) - 1]}`
              : 'Kelgusi voqealar'}
          </h3>

          {(selectedDate ? selectedEvents : upcomingEvents).length === 0 ? (
            <div className="oila-calendar__empty">
              <CalendarIcon className="h-8 w-8" />
              <p>{selectedDate ? "Bu kunda voqea yo'q" : "Kelgusi voqealar yo'q"}</p>
            </div>
          ) : (
            <div className="oila-calendar__event-list">
              {(selectedDate ? selectedEvents : upcomingEvents).map((event) => (
                <div key={event.id} className="oila-event-card" style={{ borderLeftColor: EVENT_TYPES[event.type].color }}>
                  <div className="oila-event-card__type">
                    <span>{EVENT_TYPES[event.type].emoji}</span>
                    <span style={{ color: EVENT_TYPES[event.type].color }}>{EVENT_TYPES[event.type].label}</span>
                  </div>
                  <h4 className="oila-event-card__title">{event.title}</h4>
                  <div className="oila-event-card__meta">
                    <span><Clock className="h-3.5 w-3.5" /> {event.time}</span>
                    {event.location && <span><MapPin className="h-3.5 w-3.5" /> {event.location}</span>}
                  </div>
                  {event.assignee && (
                    <span className="oila-event-card__assignee">👤 {event.assignee}</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add Event Modal */}
      {showAddEvent && (
        <div className="oila-modal-backdrop" onClick={() => setShowAddEvent(false)}>
          <div className="oila-modal" onClick={(e) => e.stopPropagation()} role="dialog">
            <div className="oila-modal__header">
              <h2>Yangi voqea qo'shish</h2>
              <button onClick={() => setShowAddEvent(false)} aria-label="Yopish">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="oila-modal__body">
              <div className="oila-form-group">
                <label htmlFor="event-title">Voqea nomi</label>
                <input id="event-title" type="text" className="oila-input" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Masalan: Shifokor qabuli" autoFocus />
              </div>
              <div className="oila-form-row">
                <div className="oila-form-group">
                  <label htmlFor="event-date">Sana</label>
                  <input id="event-date" type="date" className="oila-input" value={newDate} onChange={(e) => setNewDate(e.target.value)} />
                </div>
                <div className="oila-form-group">
                  <label htmlFor="event-time">Vaqt</label>
                  <input id="event-time" type="time" className="oila-input" value={newTime} onChange={(e) => setNewTime(e.target.value)} />
                </div>
              </div>
              <div className="oila-form-group">
                <label>Turi</label>
                <div className="oila-type-selector">
                  {(Object.entries(EVENT_TYPES) as [CalendarEvent['type'], typeof EVENT_TYPES[CalendarEvent['type']]][]).map(([key, config]) => (
                    <button
                      key={key}
                      className={`oila-type-option ${newType === key ? 'oila-type-option--active' : ''}`}
                      onClick={() => setNewType(key)}
                      style={newType === key ? { borderColor: config.color, color: config.color } : {}}
                    >
                      {config.emoji} {config.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="oila-form-group">
                <label htmlFor="event-location">Manzil (ixtiyoriy)</label>
                <input id="event-location" type="text" className="oila-input" value={newLocation} onChange={(e) => setNewLocation(e.target.value)} placeholder="Masalan: Shahar poliklinikasi" />
              </div>
            </div>
            <div className="oila-modal__footer">
              <button className="oila-btn oila-btn--outline" onClick={() => setShowAddEvent(false)}>Bekor qilish</button>
              <button className="oila-btn oila-btn--primary" onClick={handleAddEvent} disabled={!newTitle.trim() || !newDate}>
                <Check className="h-4 w-4" />
                Saqlash
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
