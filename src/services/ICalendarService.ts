import {
  AiDraftParticipantPreview,
  AppNotification,
  CalendarEvent,
  CalendarFilterMode,
  CreateEventInput,
  DirectoryCatalog,
  Participant,
  UserResponseStatus,
} from '../domain/models';

/**
 * Contratto unico tra Front-End e Back-End.
 * I componenti React dipendono ESCLUSIVAMENTE da questa interfaccia:
 * se la struttura delle API REST/GraphQL cambia nel tempo, basta aggiornare
 * l'implementazione concreta e il relativo Adapter/Mapper senza toccare la UI.
 */
export interface ICalendarService {
  /** Restituisce il profilo dell'utente loggato */
  getCurrentUser(): Promise<Participant>;

  /**
   * Recupera gli eventi della Work Week (Lun-Ven) a partire dal lunedì indicato.
   * Applica il filtro lato servizio (solo eventi a cui partecipo vs anche rifiutati dall'AI).
   */
  getWorkWeekEvents(
    mondayIsoDate: string,
    filter: CalendarFilterMode
  ): Promise<CalendarEvent[]>;

  /** Recupera rubrica partecipanti e team/gruppi */
  getDirectory(): Promise<DirectoryCatalog>;

  /**
   * Simula/richiede all'AI l'analisi preventiva dei partecipanti o gruppi inseriti
   * in fase di creazione evento (chi tenere, chi rimuovere per ridondanza e priorità stimata).
   */
  previewParticipantsOptimization(
    input: Pick<
      CreateEventInput,
      'title' | 'domain' | 'meetingType' | 'participantIds' | 'groupIds'
    >
  ): Promise<AiDraftParticipantPreview>;

  /** Crea un nuovo evento; priorità, score e ottimizzazione invitati sono calcolati dall'AI */
  createEvent(input: CreateEventInput): Promise<CalendarEvent>;

  /**
   * Consente al ricevente di confermare o sovrascrivere la decisione dell'AI:
   * APPROVED, TENTATIVE (se opinione contrastante), DECLINED.
   */
  respondToEvent(
    eventId: string,
    status: UserResponseStatus,
    note?: string
  ): Promise<CalendarEvent>;

  /** Conferma o assegna la delega intelligente a un membro del team */
  delegateEvent(
    eventId: string,
    delegateParticipantId: string
  ): Promise<CalendarEvent>;

  /** Invia l'email garbata di declinazione automatica con richiesta di verbale */
  sendAutoDeclineEmail(
    eventId: string,
    customBody?: string,
    requestMinutes?: boolean
  ): Promise<CalendarEvent>;

  /** Accetta il suggerimento AI di riprogrammazione/cambio modalità (es. luoghi distanti) */
  applyTravelOptimization(eventId: string): Promise<CalendarEvent>;

  /** Lista notifiche sugli inviti già analizzati dall'AI */
  getNotifications(): Promise<AppNotification[]>;

  /** Segna una notifica come letta */
  markNotificationRead(notificationId: string): Promise<void>;

  /** Segna tutte le notifiche come lette */
  markAllNotificationsRead(): Promise<void>;

  /**
   * Sposta data e orario di una riunione creata dall'utente corrente.
   */
  rescheduleEvent(
    eventId: string,
    date: string,
    startTime: string,
    endTime: string
  ): Promise<CalendarEvent>;

  /**
   * Simula l'arrivo dal Back-End di nuovi inviti a riunioni creati da terzi,
   * già valutati dall'AI (alcuni accettati, altri rifiutati automaticamente).
   */
  simulateIncomingThirdPartyInvites(
    mondayIsoDate: string
  ): Promise<{ accepted: CalendarEvent[]; rejected: CalendarEvent[] }>;
}
