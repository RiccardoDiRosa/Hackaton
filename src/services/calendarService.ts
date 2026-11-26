import { HttpCalendarService } from './HttpCalendarService';
import { ICalendarService } from './ICalendarService';
import { MockCalendarService } from './MockCalendarService';

/**
 * Singolo punto di accesso per l'intera applicazione Front-End.
 * Se è configurata `VITE_API_BASE_URL`, usa il client HTTP reale con il layer Adapter;
 * altrimenti usa il MockCalendarService completo per il POC / demo.
 */
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;

export const calendarService: ICalendarService = apiBaseUrl
  ? new HttpCalendarService(apiBaseUrl)
  : new MockCalendarService();
