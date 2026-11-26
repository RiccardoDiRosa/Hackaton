import React, { useState } from 'react';
import {
  CreateEventInput,
  DirectoryCatalog,
  LocationMode,
  MeetingDomain,
  MeetingType,
} from '../domain/models';

interface CreateEventModalProps {
  initialDate: string;
  initialHour?: number;
  directory: DirectoryCatalog;
  onClose: () => void;
  onCreate: (input: CreateEventInput) => Promise<void>;
}

const DOMAINS: { value: MeetingDomain; label: string }[] = [
  { value: 'FINANCE', label: 'Finance' },
  { value: 'TECH', label: 'Tech & Engineering' },
  { value: 'LEGAL', label: 'Legal & Compliance' },
  { value: 'SALES', label: 'Sales & Clienti' },
  { value: 'STRATEGY', label: 'Strategy / Board' },
  { value: 'OPERATIONS', label: 'Operations' },
  { value: 'HR', label: 'HR & People' },
];

export const CreateEventModal: React.FC<CreateEventModalProps> = ({
  initialDate,
  initialHour = 10,
  directory,
  onClose,
  onCreate,
}) => {
  const startHh = String(initialHour).padStart(2, '0');
  const endHh = String(Math.min(19, initialHour + 1)).padStart(2, '0');

  const [title, setTitle] = useState('');
  const [date, setDate] = useState(initialDate);
  const [startTime, setStartTime] = useState(`${startHh}:00`);
  const [endTime, setEndTime] = useState(`${endHh}:00`);
  const [meetingType, setMeetingType] = useState<MeetingType>('INTERNAL');
  const [domain, setDomain] = useState<MeetingDomain>('FINANCE');
  const [locationMode, setLocationMode] = useState<LocationMode>('ONLINE');
  const [addressOrRoom, setAddressOrRoom] = useState('');
  const [onlineMeetingUrl, setOnlineMeetingUrl] = useState('');
  const [description, setDescription] = useState('');
  const [participantIds, setParticipantIds] = useState<string[]>(['u-me']);
  const [groupIds, setGroupIds] = useState<string[]>([]);
  const [inviteQuery, setInviteQuery] = useState('');
  const [showInviteDropdown, setShowInviteDropdown] = useState(false);

  const [submitting, setSubmitting] = useState(false);

  const normalizedQuery = inviteQuery.trim().toLowerCase();

  const matchingGroups = directory.groups.filter(
    (g) =>
      !groupIds.includes(g.id) &&
      (normalizedQuery === '' ||
        g.name.toLowerCase().includes(normalizedQuery) ||
        g.department.toLowerCase().includes(normalizedQuery))
  );

  const matchingParticipants = directory.participants.filter(
    (p) =>
      !participantIds.includes(p.id) &&
      (normalizedQuery === '' ||
        p.name.toLowerCase().includes(normalizedQuery) ||
        p.role.toLowerCase().includes(normalizedQuery) ||
        p.department.toLowerCase().includes(normalizedQuery))
  );

  const selectedGroups = directory.groups.filter((g) => groupIds.includes(g.id));
  const selectedParticipants = directory.participants.filter((p) =>
    participantIds.includes(p.id)
  );

  const handleAddGroup = (id: string) => {
    setGroupIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setInviteQuery('');
    setShowInviteDropdown(false);
  };

  const handleRemoveGroup = (id: string) => {
    setGroupIds((prev) => prev.filter((x) => x !== id));
  };

  const handleAddParticipant = (id: string) => {
    setParticipantIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setInviteQuery('');
    setShowInviteDropdown(false);
  };

  const handleRemoveParticipant = (id: string) => {
    setParticipantIds((prev) => prev.filter((x) => x !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      await onCreate({
        title,
        date,
        startTime,
        endTime,
        meetingType,
        domain,
        description,
        locationMode,
        addressOrRoom,
        onlineMeetingUrl,
        recurrence: 'NONE',
        participantIds,
        groupIds,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-panel modal-panel--large"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h2 className="modal-title">Nuova riunione</h2>
          </div>
          <button type="button" className="btn btn--icon" onClick={onClose}>
            ✕
          </button>
        </div>

        <form className="modal-body form-grid" onSubmit={handleSubmit}>
          {/* Titolo */}
          <div className="form-field form-field--full">
            <label>Titolo della riunione *</label>
            <input
              type="text"
              required
              className="input"
              placeholder="Es. Revisione budget Q4 commessa FinBank..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          {/* Data e Orario */}
          <div className="form-field">
            <label>Data *</label>
            <input
              type="date"
              required
              className="input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <div className="form-field form-field--row">
            <div>
              <label>Inizio *</label>
              <input
                type="time"
                required
                className="input"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>
            <div>
              <label>Fine *</label>
              <input
                type="time"
                required
                className="input"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>
          </div>

          {/* Interna / Esterna & Ambito */}
          <div className="form-field">
            <label>Tipo riunione</label>
            <select
              className="input"
              value={meetingType}
              onChange={(e) => setMeetingType(e.target.value as MeetingType)}
            >
              <option value="INTERNAL">Interna</option>
              <option value="EXTERNAL">Esterna (Clienti / Fornitori)</option>
            </select>
          </div>

          <div className="form-field">
            <label>Ambito</label>
            <select
              className="input"
              value={domain}
              onChange={(e) => setDomain(e.target.value as MeetingDomain)}
            >
              {DOMAINS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          {/* Luogo: Presenza o Online */}
          <div className="form-field">
            <label>Modalità luogo</label>
            <select
              className="input"
              value={locationMode}
              onChange={(e) => setLocationMode(e.target.value as LocationMode)}
            >
              <option value="ONLINE">Online (Teams / Link virtuale)</option>
              <option value="IN_PERSON">In presenza (Sede / Sala)</option>
            </select>
          </div>

          <div className="form-field">
            {locationMode === 'ONLINE' ? (
              <>
                <label>Link riunione online</label>
                <input
                  type="text"
                  className="input"
                  placeholder="Inserisci link riunione (opzionale)..."
                  value={onlineMeetingUrl}
                  onChange={(e) => setOnlineMeetingUrl(e.target.value)}
                />
              </>
            ) : (
              <>
                <label>Sala o indirizzo sede</label>
                <input
                  type="text"
                  className="input"
                  placeholder="Es. Sede Milano – Sala Piano 3"
                  value={addressOrRoom}
                  onChange={(e) => setAddressOrRoom(e.target.value)}
                />
              </>
            )}
          </div>

          {/* Search bar unificata per Persone e Gruppi */}
          <div className="form-field form-field--full">
            <label>Partecipanti e Gruppi (l’AI rimuoverà eventuali ridondanze)</label>

            {(selectedGroups.length > 0 || selectedParticipants.length > 0) && (
              <div className="chips-wrap">
                {selectedGroups.map((grp) => (
                  <span key={grp.id} className="selected-invite-chip">
                    👥 {grp.name}
                    <button
                      type="button"
                      className="chip-remove-btn"
                      onClick={() => handleRemoveGroup(grp.id)}
                      aria-label={`Rimuovi ${grp.name}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
                {selectedParticipants.map((person) => (
                  <span key={person.id} className="selected-invite-chip">
                    {person.name}
                    <button
                      type="button"
                      className="chip-remove-btn"
                      onClick={() => handleRemoveParticipant(person.id)}
                      aria-label={`Rimuovi ${person.name}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="invite-search">
              <input
                type="text"
                className="input"
                placeholder="Cerca persona, ruolo o nome del gruppo..."
                value={inviteQuery}
                onFocus={() => setShowInviteDropdown(true)}
                onBlur={() => setTimeout(() => setShowInviteDropdown(false), 150)}
                onChange={(e) => {
                  setInviteQuery(e.target.value);
                  setShowInviteDropdown(true);
                }}
              />

              {showInviteDropdown && (
                <div className="invite-search__dropdown">
                  {matchingGroups.length === 0 && matchingParticipants.length === 0 ? (
                    <div className="invite-search__empty">
                      Nessun gruppo o partecipante trovato
                    </div>
                  ) : (
                    <>
                      {matchingGroups.map((grp) => (
                        <button
                          key={grp.id}
                          type="button"
                          className="invite-search__option"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            handleAddGroup(grp.id);
                          }}
                        >
                          <span>👥 {grp.name}</span>
                          <small>Gruppo · {grp.department}</small>
                        </button>
                      ))}
                      {matchingParticipants.map((person) => (
                        <button
                          key={person.id}
                          type="button"
                          className="invite-search__option"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            handleAddParticipant(person.id);
                          }}
                        >
                          <span>{person.name}</span>
                          <small>
                            {person.role} · {person.department}
                          </small>
                        </button>
                      ))}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Descrizione / Argomento */}
          <div className="form-field form-field--full">
            <label>Descrizione dell’evento (argomento e ordine del giorno)</label>
            <textarea
              className="input textarea"
              rows={3}
              placeholder="Descrivi obiettivi e decisioni attese per aiutare l'AI a calcolare il valore del meeting..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="form-actions form-field--full">
            <button type="button" className="btn btn--secondary" onClick={onClose}>
              Annulla
            </button>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={submitting || !title.trim()}
            >
              {submitting ? 'Salvataggio...' : 'Salva e invia inviti ottimizzati'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
