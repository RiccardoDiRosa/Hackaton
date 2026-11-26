export type MeetingType = 'INTERNAL' | 'EXTERNAL';

export type MeetingDomain =
  | 'FINANCE'
  | 'TECH'
  | 'LEGAL'
  | 'SALES'
  | 'HR'
  | 'OPERATIONS'
  | 'STRATEGY';

export type LocationMode = 'IN_PERSON' | 'ONLINE';

export type RecurrenceRule = 'NONE' | 'DAILY' | 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY';

export type MeetingPriority = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export type UserResponseStatus =
  | 'APPROVED'
  | 'TENTATIVE'
  | 'DECLINED'
  | 'DELEGATED'
  | 'PENDING';

export type AiRecommendedAction =
  | 'ATTEND'
  | 'DELEGATE'
  | 'AUTO_DECLINE'
  | 'RESCHEDULE';

export type SeniorityLevel = 'JUNIOR' | 'MID' | 'SENIOR' | 'LEAD' | 'EXECUTIVE';

export type CalendarFilterMode = 'PARTICIPATING_ONLY' | 'INCLUDE_AI_REJECTED';

export interface Participant {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  seniority: SeniorityLevel;
  skills: MeetingDomain[];
  isKeyStakeholder?: boolean;
  freeSlotsSummary?: string;
}

export interface TeamGroup {
  id: string;
  name: string;
  department: string;
  memberIds: string[];
}

export interface DelegationSuggestion {
  candidate: Participant;
  reason: string;
  hasFreeSlot: boolean;
  isJuniorGrowthOpportunity?: boolean;
}

export interface AutoDeclineDraft {
  subject: string;
  politeBody: string;
  requestMinutes: boolean;
  sentAtIso?: string;
}

export interface TravelWarningSuggestion {
  message: string;
  distanceKm?: number;
  suggestedMode?: LocationMode;
  suggestedNewStartIso?: string;
  suggestedNewEndIso?: string;
}

export interface AiDecisionDrivers {
  stakeholderFactor: string;
  teamRedundancy: string;
  skillAndAutonomy: string;
  availabilityCheck: string;
  growthOpportunity?: string;
}

export interface AiDecisionBreakdown {
  utilityScore: number; // 0 - 100
  priority: MeetingPriority;
  recommendedAction: AiRecommendedAction;
  /** Motivazione sintetica immediata ("perché sei stato scelto o meno") */
  shortReason: string;
  drivers: AiDecisionDrivers;
  delegationSuggestion?: DelegationSuggestion;
  autoDeclineDraft?: AutoDeclineDraft;
  travelWarning?: TravelWarningSuggestion;
}

export interface MeetingLocation {
  mode: LocationMode;
  addressOrRoom?: string;
  onlineMeetingUrl?: string;
}

/**
 * Modello stabile del Front-End per un evento a calendario.
 * Qualsiasi variazione del payload Back-End viene assorbita dal mapper prima di arrivare qui.
 */
export interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  startIso: string;
  endIso: string;
  meetingType: MeetingType;
  domain: MeetingDomain;
  location: MeetingLocation;
  recurrence: RecurrenceRule;
  organizer: Participant;
  participants: Participant[];
  removedByAiParticipants?: { participant: Participant; reason: string }[];
  invitedGroupIds: string[];
  userStatus: UserResponseStatus;
  userOverrideNote?: string;
  delegatedTo?: Participant;
  aiEvaluation: AiDecisionBreakdown;
  /** True quando il modello AI ha declinato/filtrato automaticamente il meeting */
  isRejectedByAi: boolean;
}

/**
 * Input del form di creazione evento.
 * Nota: la priorità NON è richiesta all'utente perché viene calcolata dall'AI.
 */
export interface CreateEventInput {
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  meetingType: MeetingType;
  domain: MeetingDomain;
  description: string;
  locationMode: LocationMode;
  addressOrRoom?: string;
  onlineMeetingUrl?: string;
  recurrence: RecurrenceRule;
  participantIds: string[];
  groupIds: string[];
}

export interface AiDraftParticipantPreview {
  keptParticipants: { participant: Participant; reason: string }[];
  removedParticipants: { participant: Participant; reason: string }[];
  estimatedPriority: MeetingPriority;
  estimatedUtilityScore: number;
  aiSummaryNote: string;
}

export interface AppNotification {
  id: string;
  eventId: string;
  eventTitle: string;
  eventStartIso: string;
  createdAtIso: string;
  read: boolean;
  recommendedAction: AiRecommendedAction;
  utilityScore: number;
  aiActionSummary: string;
  aiReason: string;
}

export interface DirectoryCatalog {
  participants: Participant[];
  groups: TeamGroup[];
}
