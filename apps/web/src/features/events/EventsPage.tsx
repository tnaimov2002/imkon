import { useState, useCallback } from 'react';
import { EventsLanding } from './EventsLanding';
import { EventsCalendar } from './EventsCalendar';
import { EventDetail } from './EventDetail';
import { EventCreate } from './EventCreate';
import { MyEvents } from './MyEvents';
import './events.css';

type Screen = 'landing' | 'calendar' | 'detail' | 'create' | 'my-events';

export function EventsPage() {
  const [screen, setScreen] = useState<Screen>('landing');
  const go = useCallback((s: Screen) => () => setScreen(s), []);

  switch (screen) {
    case 'landing': return <EventsLanding onGoCalendar={go('calendar')} onGoCreate={go('create')} onGoMyEvents={go('my-events')} onOpenEvent={go('detail')} />;
    case 'calendar': return <EventsCalendar onBack={go('landing')} onOpenEvent={go('detail')} />;
    case 'detail': return <EventDetail onBack={go('calendar')} />;
    case 'create': return <EventCreate onBack={go('landing')} />;
    case 'my-events': return <MyEvents onBack={go('landing')} />;
    default: return null;
  }
}
