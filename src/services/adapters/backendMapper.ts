import {
  CalendarEvent,
  CreateEventInput,
  Participant,
} from '../../domain/models';

/**
 * Esempio di DTO grezzo proveniente dal Back-End.
 * Anche se i nomi dei campi lato server cambiano (snake_case, strutture annidate diverse, codici numerici),
 * SOLO questo file deve essere aggiornato.
 */
export interface RawBackendEventDto {
  event_uuid: string;
  subject: string;
  agenda_text?: string;
  start_at: string;
  end_at: string;
  is_external: boolean;
  business_area: string;
  venue: {
    online: boolean;
    room_or_address?: string;
    join_url?: string;
  };
  repeat_rule?: string;
  owner: RawBackendUserDto;
  attendees: RawBackendUserDto[];
  group_ids?: string[];
  recipient_status: string;
  delegated_user?: RawBackendUserDto | null;
  ai_assessment: {
    score: number;
    computed_priority: string;
    suggested_action: string;
    motivation_short: string;
    auto_rejected: boolean;
    factors?: {
      hierarchy?: string;
      redundancy?: string;
      competence?: string;
      availability?: string;
      junior_growth?: string;
    };
    delegate_candidate?: {
      user: RawBackendUserDto;
      why: string;
      calendar_free: boolean;
      growth_flag?: boolean;
    } | null;
    polite_decline_template?: {
      email_subject: string;
      email_body: string;
      ask_minutes: boolean;
    } | null;
    distance_alert?: {
      warning_text: string;
      km?: number;
      proposed_start?: string;
      proposed_end?: string;
      proposed_online?: boolean;
    } | null;
  };
}

export interface RawBackendUserDto {
  uid: string;
  full_name: string;
  mail: string;
  job_title: string;
  dept: string;
  level: string;
  domains?: string[];
  vip?: boolean;
}

export function mapBackendUserToParticipant(dto: RawBackendUserDto): Participant {
  return {
    id: dto.uid,
    name: dto.full_name,
    email: dto.mail,
    role: dto.job_title,
    department: dto.dept,
    seniority: (dto.level?.toUpperCase() as Participant['seniority']) || 'MID',
    skills: (dto.domains?.map((d) => d.toUpperCase()) as Participant['skills']) || ['TECH'],
    isKeyStakeholder: Boolean(dto.vip),
  };
}

export function mapBackendEventToDomain(dto: RawBackendEventDto): CalendarEvent {
  return {
    id: dto.event_uuid,
    title: dto.subject,
    description: dto.agenda_text ?? '',
    startIso: dto.start_at,
    endIso: dto.end_at,
    meetingType: dto.is_external ? 'EXTERNAL' : 'INTERNAL',
    domain: (dto.business_area?.toUpperCase() as CalendarEvent['domain']) || 'STRATEGY',
    location: {
      mode: dto.venue.online ? 'ONLINE' : 'IN_PERSON',
      addressOrRoom: dto.venue.room_or_address,
      onlineMeetingUrl: dto.venue.join_url,
    },
    recurrence: (dto.repeat_rule?.toUpperCase() as CalendarEvent['recurrence']) || 'NONE',
    organizer: mapBackendUserToParticipant(dto.owner),
    participants: dto.attendees.map(mapBackendUserToParticipant),
    invitedGroupIds: dto.group_ids ?? [],
    userStatus:
      (dto.recipient_status?.toUpperCase() as CalendarEvent['userStatus']) || 'PENDING',
    delegatedTo: dto.delegated_user
      ? mapBackendUserToParticipant(dto.delegated_user)
      : undefined,
    isRejectedByAi: dto.ai_assessment.auto_rejected,
    aiEvaluation: {
      utilityScore: dto.ai_assessment.score,
      priority:
        (dto.ai_assessment.computed_priority?.toUpperCase() as CalendarEvent['aiEvaluation']['priority']) ||
        'MEDIUM',
      recommendedAction:
        (dto.ai_assessment.suggested_action?.toUpperCase() as CalendarEvent['aiEvaluation']['recommendedAction']) ||
        'ATTEND',
      shortReason: dto.ai_assessment.motivation_short,
      drivers: {
        stakeholderFactor:
          dto.ai_assessment.factors?.hierarchy ?? 'Nessuno stakeholder critico rilevato',
        teamRedundancy:
          dto.ai_assessment.factors?.redundancy ?? 'Nessuna ridondanza di reparto',
        skillAndAutonomy:
          dto.ai_assessment.factors?.competence ?? 'Competenze allineate al ruolo',
        availabilityCheck:
          dto.ai_assessment.factors?.availability ?? 'Slot disponibile a calendario',
        growthOpportunity: dto.ai_assessment.factors?.junior_growth,
      },
      delegationSuggestion: dto.ai_assessment.delegate_candidate
        ? {
            candidate: mapBackendUserToParticipant(
              dto.ai_assessment.delegate_candidate.user
            ),
            reason: dto.ai_assessment.delegate_candidate.why,
            hasFreeSlot: dto.ai_assessment.delegate_candidate.calendar_free,
            isJuniorGrowthOpportunity: Boolean(
              dto.ai_assessment.delegate_candidate.growth_flag
            ),
          }
        : undefined,
      autoDeclineDraft: dto.ai_assessment.polite_decline_template
        ? {
            subject: dto.ai_assessment.polite_decline_template.email_subject,
            politeBody: dto.ai_assessment.polite_decline_template.email_body,
            requestMinutes: dto.ai_assessment.polite_decline_template.ask_minutes,
          }
        : undefined,
      travelWarning: dto.ai_assessment.distance_alert
        ? {
            message: dto.ai_assessment.distance_alert.warning_text,
            distanceKm: dto.ai_assessment.distance_alert.km,
            suggestedMode: dto.ai_assessment.distance_alert.proposed_online
              ? 'ONLINE'
              : undefined,
            suggestedNewStartIso: dto.ai_assessment.distance_alert.proposed_start,
            suggestedNewEndIso: dto.ai_assessment.distance_alert.proposed_end,
          }
        : undefined,
    },
  };
}

export function mapCreateEventInputToBackendDto(input: CreateEventInput) {
  return {
    subject: input.title,
    start_at: `${input.date}T${input.startTime}:00`,
    end_at: `${input.date}T${input.endTime}:00`,
    is_external: input.meetingType === 'EXTERNAL',
    business_area: input.domain,
    agenda_text: input.description,
    venue: {
      online: input.locationMode === 'ONLINE',
      room_or_address: input.locationMode === 'IN_PERSON' ? input.addressOrRoom : undefined,
      join_url: input.locationMode === 'ONLINE' ? input.onlineMeetingUrl : undefined,
    },
    repeat_rule: input.recurrence,
    attendee_ids: input.participantIds,
    group_ids: input.groupIds,
  };
}
