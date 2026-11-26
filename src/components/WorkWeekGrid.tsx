import React, { useState } from 'react';
import { CalendarEvent } from '../domain/models';
import {
  WorkWeekDayColumn,
  formatTimeRange,
  getMinutesFromStartOfDay,
} from '../utils/dateUtils';

interface WorkWeekGridProps {
  days: WorkWeekDayColumn[];
  events: CalendarEvent[];
  currentUserId: string;
  onSelectEvent: (event: CalendarEvent) => void;
  onQuickCreateSlot: (isoDate: string, hour: number) => void;
  onRescheduleEvent: (
    eventId: string,
    date: string,
    startTime: string,
    endTime: string
  ) => Promise<void>;
}

const START_HOUR = 8;
const END_HOUR = 19;
const HOUR_HEIGHT_PX = 64;
const HOURS = Array.from(
  { length: END_HOUR - START_HOUR + 1 },
  (_, idx) => START_HOUR + idx
);

interface PositionedEvent {
  event: CalendarEvent;
  topPx: number;
  heightPx: number;
  colIndex: number;
  totalCols: number;
}

function layoutDayEvents(dayEvents: CalendarEvent[]): PositionedEvent[] {
  const sorted = [...dayEvents].sort((a, b) => a.startIso.localeCompare(b.startIso));
  const groups: CalendarEvent[][] = [];

  for (const evt of sorted) {
    const startMin = getMinutesFromStartOfDay(evt.startIso);
    const lastGroup = groups[groups.length - 1];
    if (!lastGroup) {
      groups.push([evt]);
      continue;
    }
    const groupMaxEnd = Math.max(
      ...lastGroup.map((e) => getMinutesFromStartOfDay(e.endIso))
    );
    if (startMin < groupMaxEnd) {
      lastGroup.push(evt);
    } else {
      groups.push([evt]);
    }
  }

  const positioned: PositionedEvent[] = [];
  for (const group of groups) {
    const totalCols = group.length;
    group.forEach((event, colIndex) => {
      const startMin = getMinutesFromStartOfDay(event.startIso);
      const endMin = Math.max(
        startMin + 30,
        getMinutesFromStartOfDay(event.endIso)
      );
      const clampedStart = Math.max(START_HOUR * 60, startMin);
      const topPx = ((clampedStart - START_HOUR * 60) / 60) * HOUR_HEIGHT_PX;
      const heightPx = Math.max(
        48,
        ((endMin - clampedStart) / 60) * HOUR_HEIGHT_PX - 4
      );
      positioned.push({
        event,
        topPx,
        heightPx,
        colIndex,
        totalCols,
      });
    });
  }

  return positioned;
}

export const WorkWeekGrid: React.FC<WorkWeekGridProps> = ({
  days,
  events,
  currentUserId,
  onSelectEvent,
  onQuickCreateSlot,
  onRescheduleEvent,
}) => {
  const [draggedEventId, setDraggedEventId] = useState<string | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<string | null>(null);
  const totalHeightPx = HOURS.length * HOUR_HEIGHT_PX;

  const handleDropOnCell = (targetDate: string, targetHour: number, e: React.DragEvent) => {
    e.preventDefault();
    const droppedId = e.dataTransfer.getData('text/plain') || draggedEventId;
    setDraggedEventId(null);
    setDragOverSlot(null);
    if (!droppedId) return;

    const evt = events.find((item) => item.id === droppedId);
    if (!evt || evt.organizer.id !== currentUserId) return;

    const origStartMin = getMinutesFromStartOfDay(evt.startIso);
    const origEndMin = getMinutesFromStartOfDay(evt.endIso);
    const durationMin = Math.max(30, origEndMin - origStartMin);

    const newStartMin = targetHour * 60;
    const newEndMin = Math.min(20 * 60, newStartMin + durationMin);

    const toHHmm = (totalMin: number) => {
      const h = String(Math.floor(totalMin / 60)).padStart(2, '0');
      const m = String(totalMin % 60).padStart(2, '0');
      return `${h}:${m}`;
    };

    void onRescheduleEvent(evt.id, targetDate, toHHmm(newStartMin), toHHmm(newEndMin));
  };

  return (
    <div className="calendar-shell">
      {/* Intestazione giorni Lun-Ven */}
      <div className="calendar-header">
        <div className="calendar-header__gutter">GMT+1</div>
        {days.map((day) => (
          <div
            key={day.isoDate}
            className={`calendar-header__day ${day.isToday ? 'is-today' : ''}`}
          >
            <span className="calendar-header__day-number">{day.dayNumber}</span>
            <span className="calendar-header__day-name">{day.dayNameShort}</span>
          </div>
        ))}
      </div>

      {/* Corpo griglia oraria */}
      <div className="calendar-body">
        <div className="calendar-time-col" style={{ height: totalHeightPx }}>
          {HOURS.map((hour) => (
            <div
              key={hour}
              className="calendar-time-col__slot"
              style={{ height: HOUR_HEIGHT_PX }}
            >
              <span>{String(hour).padStart(2, '0')}:00</span>
            </div>
          ))}
        </div>

        <div className="calendar-days-cols">
          {days.map((day) => {
            const dayEvents = events.filter((e) =>
              e.startIso.startsWith(day.isoDate)
            );
            const positionedEvents = layoutDayEvents(dayEvents);

            return (
              <div
                key={day.isoDate}
                className={`calendar-day-col ${day.isToday ? 'is-today' : ''}`}
                style={{ height: totalHeightPx }}
              >
                {HOURS.map((hour) => {
                  const slotKey = `${day.isoDate}-${hour}`;
                  const isDragTarget = dragOverSlot === slotKey;
                  return (
                    <div
                      key={hour}
                      className={`calendar-hour-cell ${isDragTarget ? 'is-drag-over' : ''}`}
                      style={{ height: HOUR_HEIGHT_PX }}
                      onClick={() => onQuickCreateSlot(day.isoDate, hour)}
                      onDragOver={(e) => {
                        if (!draggedEventId) return;
                        e.preventDefault();
                        if (dragOverSlot !== slotKey) setDragOverSlot(slotKey);
                      }}
                      onDragLeave={() => {
                        if (dragOverSlot === slotKey) setDragOverSlot(null);
                      }}
                      onDrop={(e) => handleDropOnCell(day.isoDate, hour, e)}
                      title={`Clicca per creare un evento alle ${String(hour).padStart(2, '0')}:00`}
                    />
                  );
                })}

                {positionedEvents.map(
                  ({ event, topPx, heightPx, colIndex, totalCols }) => {
                    const widthPct = 100 / totalCols;
                    const leftPct = colIndex * widthPct;
                    const priorityClass = `priority-${event.aiEvaluation.priority.toLowerCase()}`;
                    const statusClass = `status-${event.userStatus.toLowerCase()}`;
                    const isMine = event.organizer.id === currentUserId;

                    return (
                      <article
                        key={event.id}
                        draggable={isMine}
                        onDragStart={(e) => {
                          if (!isMine) return;
                          e.dataTransfer.setData('text/plain', event.id);
                          setDraggedEventId(event.id);
                        }}
                        onDragEnd={() => {
                          setDraggedEventId(null);
                          setDragOverSlot(null);
                        }}
                        className={`event-card ${priorityClass} ${statusClass} ${
                          event.isRejectedByAi ? 'is-ai-rejected' : ''
                        } ${isMine ? 'is-draggable' : ''}`}
                        style={{
                          top: `${topPx}px`,
                          height: `${heightPx}px`,
                          left: `calc(${leftPct}% + 4px)`,
                          width: `calc(${widthPct}% - 8px)`,
                        }}
                        onClick={(ev) => {
                          ev.stopPropagation();
                          onSelectEvent(event);
                        }}
                        title={
                          isMine
                            ? 'Trascina per spostare data/ora o clicca per i dettagli'
                            : 'Clicca per i dettagli'
                        }
                      >
                        <div className="event-card__top">
                          <span className="event-card__time">
                            {formatTimeRange(event.startIso, event.endIso)}
                          </span>
                        </div>

                        <div className="event-card__title">{event.title}</div>

                        {heightPx >= 72 && (
                          <div className="event-card__meta">
                            <span>
                              {event.location.mode === 'ONLINE'
                                ? '💻 Online'
                                : `📍 ${event.location.addressOrRoom ?? 'Presenza'}`}
                            </span>
                          </div>
                        )}
                      </article>
                    );
                  }
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
