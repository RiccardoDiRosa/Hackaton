import React from 'react';
import { CalendarFilterMode, Participant } from '../domain/models';

interface TopToolbarProps {
  currentUser: Participant | null;
  weekRangeLabel: string;
  filterMode: CalendarFilterMode;
  onPrevWeek: () => void;
  onNextWeek: () => void;
  onToday: () => void;
  onFilterChange: (mode: CalendarFilterMode) => void;
  onSimulateIncoming: () => void;
  onOpenCreateModal: () => void;
}

export const TopToolbar: React.FC<TopToolbarProps> = ({
  currentUser,
  weekRangeLabel,
  filterMode,
  onPrevWeek,
  onNextWeek,
  onToday,
  onFilterChange,
  onSimulateIncoming,
  onOpenCreateModal,
}) => {
  return (
    <header className="topbar">
      <div className="topbar__left">
        <div className="brand">
          <span className="brand__icon">📅</span>
          <div>
            <h1 className="brand__title">With or Without You</h1>
            <span className="brand__subtitle">
              Smart Meeting Assistant · Settimana lavorativa
            </span>
          </div>
        </div>

        <div className="week-nav">
          <button type="button" className="btn btn--secondary" onClick={onToday}>
            Oggi
          </button>
          <div className="week-nav__arrows">
            <button
              type="button"
              className="btn btn--icon"
              onClick={onPrevWeek}
              title="Settimana precedente"
            >
              ‹
            </button>
            <button
              type="button"
              className="btn btn--icon"
              onClick={onNextWeek}
              title="Settimana successiva"
            >
              ›
            </button>
          </div>
          <span className="week-nav__label">{weekRangeLabel}</span>
          <span className="view-pill">Work Week (Lun–Ven)</span>
        </div>
      </div>

      <div className="topbar__right">
        <div className="filter-toggle" role="group" aria-label="Filtro eventi AI">
          <button
            type="button"
            className={`filter-toggle__btn ${
              filterMode === 'PARTICIPATING_ONLY' ? 'is-active' : ''
            }`}
            onClick={() => onFilterChange('PARTICIPATING_ONLY')}
          >
            Solo eventi a cui partecipo
          </button>
          <button
            type="button"
            className={`filter-toggle__btn ${
              filterMode === 'INCLUDE_AI_REJECTED' ? 'is-active' : ''
            }`}
            onClick={() => onFilterChange('INCLUDE_AI_REJECTED')}
          >
            Mostra anche rifiutati dall’AI
          </button>
        </div>

        <button
          type="button"
          className="btn btn--secondary"
          onClick={onSimulateIncoming}
          title="Simula arrivo riunioni create da terzi (alcune accettate, altre rifiutate dall'AI)"
        >
          ↻ Simula inviti terzi
        </button>

        <button type="button" className="btn btn--primary" onClick={onOpenCreateModal}>
          + Nuovo evento
        </button>

        {currentUser && (
          <div className="user-chip" title={`${currentUser.role} (${currentUser.department})`}>
            <span className="user-chip__avatar">
              {currentUser.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)}
            </span>
            <span className="user-chip__name">{currentUser.name}</span>
          </div>
        )}
      </div>
    </header>
  );
};
