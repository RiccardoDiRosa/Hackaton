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
import { ICalendarService } from './ICalendarService';
import {
  RawBackendEventDto,
  RawBackendUserDto,
  mapBackendEventToDomain,
  mapBackendUserToParticipant,
  mapCreateEventInputToBackendDto,
} from './adapters/backendMapper';

/**
 * Implementazione HTTP pronta per il collegamento al Back-End reale.
 * Qualsiasi modifica agli endpoint o al formato JSON del server rimane confinata qui
 * e in `adapters/backendMapper.ts`.
 */
export class HttpCalendarService implements ICalendarService {
  constructor(private readonly baseUrl: string) {}

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
      ...init,
    });
    if (!response.ok) {
      throw new Error(`Errore API (${response.status}): ${response.statusText}`);
    }
    return response.json() as Promise<T>;
  }

  async getCurrentUser(): Promise<Participant> {
    const dto = await this.request<RawBackendUserDto>('/me');
    return mapBackendUserToParticipant(dto);
  }

  async getWorkWeekEvents(
    mondayIsoDate: string,
    filter: CalendarFilterMode
  ): Promise<CalendarEvent[]> {
    const includeRejected = filter === 'INCLUDE_AI_REJECTED' ? 'true' : 'false';
    const dtos = await this.request<RawBackendEventDto[]>(
      `/events/work-week?start=${encodeURIComponent(mondayIsoDate)}&includeRejected=${includeRejected}`
    );
    return dtos.map(mapBackendEventToDomain);
  }

  async getDirectory(): Promise<DirectoryCatalog> {
    return this.request<DirectoryCatalog>('/directory');
  }

  async previewParticipantsOptimization(
    input: Pick<
      CreateEventInput,
      'title' | 'domain' | 'meetingType' | 'participantIds' | 'groupIds'
    >
  ): Promise<AiDraftParticipantPreview> {
    return this.request<AiDraftParticipantPreview>('/ai/preview-participants', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async createEvent(input: CreateEventInput): Promise<CalendarEvent> {
    const payload = mapCreateEventInputToBackendDto(input);
    const createdDto = await this.request<RawBackendEventDto>('/events', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return mapBackendEventToDomain(createdDto);
  }

  async respondToEvent(
    eventId: string,
    status: UserResponseStatus,
    note?: string
  ): Promise<CalendarEvent> {
    const updatedDto = await this.request<RawBackendEventDto>(
      `/events/${encodeURIComponent(eventId)}/response`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status, note }),
      }
    );
    return mapBackendEventToDomain(updatedDto);
  }

  async delegateEvent(
    eventId: string,
    delegateParticipantId: string
  ): Promise<CalendarEvent> {
    const updatedDto = await this.request<RawBackendEventDto>(
      `/events/${encodeURIComponent(eventId)}/delegate`,
      {
        method: 'POST',
        body: JSON.stringify({ delegateParticipantId }),
      }
    );
    return mapBackendEventToDomain(updatedDto);
  }

  async sendAutoDeclineEmail(
    eventId: string,
    customBody?: string,
    requestMinutes = true
  ): Promise<CalendarEvent> {
    const updatedDto = await this.request<RawBackendEventDto>(
      `/events/${encodeURIComponent(eventId)}/auto-decline`,
      {
        method: 'POST',
        body: JSON.stringify({ customBody, requestMinutes }),
      }
    );
    return mapBackendEventToDomain(updatedDto);
  }

  async applyTravelOptimization(eventId: string): Promise<CalendarEvent> {
    const updatedDto = await this.request<RawBackendEventDto>(
      `/events/${encodeURIComponent(eventId)}/apply-travel-suggestion`,
      {
        method: 'POST',
      }
    );
    return mapBackendEventToDomain(updatedDto);
  }

  async getNotifications(): Promise<AppNotification[]> {
    return this.request<AppNotification[]>('/notifications');
  }

  async markNotificationRead(notificationId: string): Promise<void> {
    await this.request<void>(`/notifications/${encodeURIComponent(notificationId)}/read`, {
      method: 'PATCH',
    });
  }

  async markAllNotificationsRead(): Promise<void> {
    await this.request<void>('/notifications/read-all', {
      method: 'POST',
    });
  }

  async rescheduleEvent(
    eventId: string,
    date: string,
    startTime: string,
    endTime: string
  ): Promise<CalendarEvent> {
    const updatedDto = await this.request<RawBackendEventDto>(
      `/events/${encodeURIComponent(eventId)}/reschedule`,
      {
        method: 'PATCH',
        body: JSON.stringify({
          start_at: `${date}T${startTime}:00`,
          end_at: `${date}T${endTime}:00`,
        }),
      }
    );
    return mapBackendEventToDomain(updatedDto);
  }

  async simulateIncomingThirdPartyInvites(
    mondayIsoDate: string
  ): Promise<{ accepted: CalendarEvent[]; rejected: CalendarEvent[] }> {
    const dtos = await this.request<{
      accepted: RawBackendEventDto[];
      rejected: RawBackendEventDto[];
    }>(`/events/simulate-incoming?monday=${encodeURIComponent(mondayIsoDate)}`, {
      method: 'POST',
    });
    return {
      accepted: dtos.accepted.map(mapBackendEventToDomain),
      rejected: dtos.rejected.map(mapBackendEventToDomain),
    };
  }
}
