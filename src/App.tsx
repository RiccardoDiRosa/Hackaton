import React, { useCallback, useEffect, useState } from 'react';
import { CreateEventModal } from './components/CreateEventModal';
import { EventDetailModal } from './components/EventDetailModal';
import { TopToolbar } from './components/TopToolbar';
import { WorkWeekGrid } from './components/WorkWeekGrid';
import {
  CalendarEvent,
  CalendarFilterMode,
  CreateEventInput,
  DirectoryCatalog,
  Participant,
  UserResponseStatus,
} from './domain/models';
import { calendarService } from './services/calendarService';
import {
  addDaysIso,
  formatIsoDate,
  formatWorkWeekRangeLabel,
  getMondayOfDate,
  getWorkWeekDays,
} from './utils/dateUtils';

export const App: React.FC = () => {
  const [mondayIso, setMondayIso] = useState<string>(() =>
    formatIsoDate(getMondayOfDate(new Date()))
  );
  const [filterMode, setFilterMode] =
    useState<CalendarFilterMode>('PARTICIPATING_ONLY');

  const [currentUser, setCurrentUser] = useState<Participant | null>(null);
  const [directory, setDirectory] = useState<DirectoryCatalog>({
    participants: [],
    groups: [],
  });

  const [visibleEvents, setVisibleEvents] = useState<CalendarEvent[]>([]);
  const [allWeekEvents, setAllWeekEvents] = useState<CalendarEvent[]>([]);

  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [createSlot, setCreateSlot] = useState<{
    isoDate: string;
    hour?: number;
  } | null>(null);

  const loadData = useCallback(async () => {
    const [user, dir, filteredEvts, fullEvts] = await Promise.all([
      calendarService.getCurrentUser(),
      calendarService.getDirectory(),
      calendarService.getWorkWeekEvents(mondayIso, filterMode),
      calendarService.getWorkWeekEvents(mondayIso, 'INCLUDE_AI_REJECTED'),
    ]);
    setCurrentUser(user);
    setDirectory(dir);
    setVisibleEvents(filteredEvts);
    setAllWeekEvents(fullEvts);
  }, [mondayIso, filterMode]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const selectedEvent =
    allWeekEvents.find((e) => e.id === selectedEventId) ?? null;

  const days = getWorkWeekDays(mondayIso);
  const weekRangeLabel = formatWorkWeekRangeLabel(mondayIso);

  const handleCreateEvent = async (input: CreateEventInput) => {
    const created = await calendarService.createEvent(input);
    setCreateSlot(null);
    await loadData();
    setSelectedEventId(created.id);
  };

  const handleRespond = async (
    eventId: string,
    status: UserResponseStatus,
    note?: string
  ) => {
    await calendarService.respondToEvent(eventId, status, note);
    await loadData();
  };

  const handleSimulateIncoming = async () => {
    await calendarService.simulateIncomingThirdPartyInvites(mondayIso);
    await loadData();
  };

  const handleRescheduleEvent = async (
    eventId: string,
    date: string,
    startTime: string,
    endTime: string
  ) => {
    await calendarService.rescheduleEvent(eventId, date, startTime, endTime);
    await loadData();
  };

  return (
    <div className="app-layout">
      <TopToolbar
        currentUser={currentUser}
        weekRangeLabel={weekRangeLabel}
        filterMode={filterMode}
        onPrevWeek={() => setMondayIso((prev) => addDaysIso(prev, -7))}
        onNextWeek={() => setMondayIso((prev) => addDaysIso(prev, 7))}
        onToday={() => setMondayIso(formatIsoDate(getMondayOfDate(new Date())))}
        onFilterChange={setFilterMode}
        onSimulateIncoming={handleSimulateIncoming}
        onOpenCreateModal={() =>
          setCreateSlot({ isoDate: days[0]?.isoDate ?? mondayIso, hour: 10 })
        }
      />

      <main className="main-workspace">
        <WorkWeekGrid
          days={days}
          events={visibleEvents}
          currentUserId={currentUser?.id ?? 'u-me'}
          onSelectEvent={(evt) => setSelectedEventId(evt.id)}
          onQuickCreateSlot={(isoDate, hour) => setCreateSlot({ isoDate, hour })}
          onRescheduleEvent={handleRescheduleEvent}
        />
      </main>

      {selectedEvent && (
        <EventDetailModal
          event={selectedEvent}
          currentUserId={currentUser?.id ?? 'u-me'}
          onClose={() => setSelectedEventId(null)}
          onRespond={handleRespond}
          onReschedule={handleRescheduleEvent}
        />
      )}

      {createSlot && (
        <CreateEventModal
          initialDate={createSlot.isoDate}
          initialHour={createSlot.hour}
          directory={directory}
          onClose={() => setCreateSlot(null)}
          onCreate={handleCreateEvent}
        />
      )}
    </div>
  );
};
