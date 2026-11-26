import React, { useState } from 'react';
import {
  CalendarEvent,
  RecurrenceRule,
  UserResponseStatus,
} from '../domain/models';
import { formatTimeRange, parseIsoDateLocal } from '../utils/dateUtils';

interface EventDetailModalProps {
  event: CalendarEvent;
  currentUserId: string;
  onClose: () => void;
  onRespond: (
    eventId: string,
    status: UserResponseStatus,
    note?: string
  ) => Promise<void>;
  onReschedule: (
    eventId: string,
    date: string,
    startTime: string,
    endTime: string
  ) => Promise<void>;
}

const RECURRENCE_LABELS: Record<RecurrenceRule, string> = {
  NONE: '',
  DAILY: 'Ogni giorno',
  WEEKLY: 'Ogni settimana',
  BIWEEKLY: 'Ogni 2 settimane',
  MONTHLY: 'Ogni mese',
};

function formatHumanDate(isoDateTime: string): string {
  const dt = parseIsoDateLocal(isoDateTime.slice(0, 10));
  return dt.toLocaleDateString('it-IT', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export const EventDetailModal: React.FC<EventDetailModalProps> = ({
  event,
  currentUserId,
  onClose,
  onRespond,
  onReschedule,
}) => {
  const isMine = event.organizer.id === currentUserId;
  const [busy, setBusy] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState(false);
  const [editDate, setEditDate] = useState(event.startIso.slice(0, 10));
  const [editStartTime, setEditStartTime] = useState(event.startIso.slice(11, 16));
  const [editEndTime, setEditEndTime] = useState(event.endIso.slice(11, 16));

  const runAction = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editDate || !editStartTime || !editEndTime) return;
    await runAction(async () => {
      await onReschedule(event.id, editDate, editStartTime, editEndTime);
      setEditingSchedule(false);
    });
  };

  const recurrenceText = RECURRENCE_LABELS[event.recurrence];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="teams-detail-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* Top bar minimale stile Microsoft Teams */}
        <div className="teams-detail__topbar">
          <div className="teams-detail__rsvp-bar">
            <div className="teams-rsvp-group" role="group" aria-label="Risposta invito">
              <button
                type="button"
                disabled={busy}
                className={`teams-rsvp-btn ${
                  event.userStatus === 'APPROVED' ? 'is-selected' : ''
                }`}
                onClick={() => runAction(() => onRespond(event.id, 'APPROVED'))}
              >
                ✓ Accetta
              </button>
              <button
                type="button"
                disabled={busy}
                className={`teams-rsvp-btn ${
                  event.userStatus === 'TENTATIVE' ? 'is-selected' : ''
                }`}
                onClick={() => runAction(() => onRespond(event.id, 'TENTATIVE'))}
                title="In forse / Opinione contrastante"
              >
                ? In forse
              </button>
              <button
                type="button"
                disabled={busy}
                className={`teams-rsvp-btn ${
                  event.userStatus === 'DECLINED' ? 'is-selected is-declined' : ''
                }`}
                onClick={() => runAction(() => onRespond(event.id, 'DECLINED'))}
              >
                ✕ Rifiuta
              </button>
            </div>
          </div>

          <button
            type="button"
            className="teams-close-btn"
            onClick={onClose}
            aria-label="Chiudi"
          >
            ✕
          </button>
        </div>

        {/* Titolo e dettagli minimali stile Teams */}
        <div className="teams-detail__body">
          <h2 className="teams-detail__title">{event.title}</h2>

          <div className="teams-detail__rows">
            <div className="teams-row">
              <span className="teams-row__icon">🕒</span>
              <div className="teams-row__content">
                <div className="teams-schedule-line">
                  <span>
                    {formatHumanDate(event.startIso)} ·{' '}
                    {formatTimeRange(event.startIso, event.endIso)}
                  </span>
                  {recurrenceText && (
                    <span className="teams-row__sub"> · {recurrenceText}</span>
                  )}
                  {isMine && !editingSchedule && (
                    <button
                      type="button"
                      className="link-inline"
                      onClick={() => {
                        setEditDate(event.startIso.slice(0, 10));
                        setEditStartTime(event.startIso.slice(11, 16));
                        setEditEndTime(event.endIso.slice(11, 16));
                        setEditingSchedule(true);
                      }}
                    >
                      Modifica data/ora
                    </button>
                  )}
                </div>

                {isMine && editingSchedule && (
                  <form className="teams-reschedule-form" onSubmit={handleSaveSchedule}>
                    <input
                      type="date"
                      className="input input--sm"
                      value={editDate}
                      onChange={(e) => setEditDate(e.target.value)}
                      required
                    />
                    <input
                      type="time"
                      className="input input--sm"
                      value={editStartTime}
                      onChange={(e) => setEditStartTime(e.target.value)}
                      required
                    />
                    <input
                      type="time"
                      className="input input--sm"
                      value={editEndTime}
                      onChange={(e) => setEditEndTime(e.target.value)}
                      required
                    />
                    <button
                      type="submit"
                      className="btn btn--primary btn--sm"
                      disabled={busy}
                    >
                      Salva
                    </button>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => setEditingSchedule(false)}
                    >
                      Annulla
                    </button>
                  </form>
                )}
              </div>
            </div>

            <div className="teams-row">
              <span className="teams-row__icon">
                {event.location.mode === 'ONLINE' ? '💻' : '📍'}
              </span>
              <div className="teams-row__content">
                {event.location.mode === 'ONLINE' ? (
                  <span>Riunione di Microsoft Teams</span>
                ) : (
                  <span>{event.location.addressOrRoom}</span>
                )}
              </div>
            </div>

            <div className="teams-row">
              <span className="teams-row__icon">👤</span>
              <div className="teams-row__content">
                <div className="teams-organizer-line">
                  <strong>{event.organizer.name}</strong>
                  <span className="teams-row__sub">Organizzatore</span>
                </div>
                <div className="teams-attendees-list">
                  {event.participants.map((p) => (
                    <span key={p.id} className="teams-attendee" title={p.role}>
                      <span className="teams-avatar">{getInitials(p.name)}</span>
                      <span>{p.name}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="teams-row">
              <span className="teams-row__icon">🗂</span>
              <div className="teams-row__content teams-row__meta-line">
                <span>
                  {event.meetingType === 'EXTERNAL' ? 'Esterna' : 'Interna'} ·{' '}
                  {event.domain}
                </span>
              </div>
            </div>

            {event.description && (
              <div className="teams-row">
                <span className="teams-row__icon">≡</span>
                <div className="teams-row__content teams-detail__desc">
                  {event.description}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
