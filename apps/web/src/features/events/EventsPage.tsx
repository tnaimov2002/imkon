import { useState, useCallback } from 'react';
import { EventsLanding } from './EventsLanding';
import { EventsCalendar } from './EventsCalendar';
import { EventDetail } from './EventDetail';
import { EventCreate } from './EventCreate';
import { MyEvents } from './MyEvents';
import './events.css';

type Screen = 'landing' | 'calendar' | 'detail' | 'create' | 'my-events';

/**
 * Events feature orchestrator.
 *
 * Navigation is internal screen-state (the route /dashboard/events is mounted
 * once in App.tsx). The selected event id is threaded through state so the
 * detail/registration screens always operate on a real event row — no global
 * "current event" singleton, and detail reads the real row by id.
 */
export function EventsPage() {
  const [screen, setScreen] = useState<Screen>('landing');
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  const openEvent = useCallback((id: string) => {
    setSelectedEventId(id);
    setScreen('detail');
  }, []);

  const go = useCallback((s: Screen) => () => setScreen(s), []);
  const backToLanding = useCallback(() => setScreen('landing'), []);
  const backToCalendar = useCallback(() => setScreen('calendar'), []);

  switch (screen) {
    case 'landing':
      return (
        <EventsLanding
          onGoCalendar={go('calendar')}
          onGoCreate={go('create')}
          onGoMyEvents={go('my-events')}
          onOpenEvent={openEvent}
        />
      );
    case 'calendar':
      return <EventsCalendar onBack={backToLanding} onOpenEvent={openEvent} />;
    case 'detail':
      return <EventDetail eventId={selectedEventId} onBack={backToCalendar} />;
    case 'create':
      return <EventCreate onBack={backToLanding} />;
    case 'my-events':
      return <MyEvents onBack={backToLanding} onOpenEvent={openEvent} />;
    default:
      return null;
  }
}
