const ITALIAN_WEEKDAYS = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven'];
const ITALIAN_MONTHS = [
  'Gennaio',
  'Febbraio',
  'Marzo',
  'Aprile',
  'Maggio',
  'Giugno',
  'Luglio',
  'Agosto',
  'Settembre',
  'Ottobre',
  'Novembre',
  'Dicembre',
];

export function getMondayOfDate(date: Date): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = copy.getDay(); // 0 = Dom, 1 = Lun ... 6 = Sab
  const diffToMonday = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diffToMonday);
  return copy;
}

export function formatIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseIsoDateLocal(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDaysIso(isoDate: string, days: number): string {
  const dt = parseIsoDateLocal(isoDate);
  dt.setDate(dt.getDate() + days);
  return formatIsoDate(dt);
}

export interface WorkWeekDayColumn {
  isoDate: string;
  dayNameShort: string;
  dayNumber: number;
  isToday: boolean;
}

export function getWorkWeekDays(mondayIsoDate: string): WorkWeekDayColumn[] {
  const todayIso = formatIsoDate(new Date());
  return ITALIAN_WEEKDAYS.map((dayNameShort, index) => {
    const isoDate = addDaysIso(mondayIsoDate, index);
    const dt = parseIsoDateLocal(isoDate);
    return {
      isoDate,
      dayNameShort,
      dayNumber: dt.getDate(),
      isToday: isoDate === todayIso,
    };
  });
}

export function formatWorkWeekRangeLabel(mondayIsoDate: string): string {
  const mon = parseIsoDateLocal(mondayIsoDate);
  const fri = parseIsoDateLocal(addDaysIso(mondayIsoDate, 4));
  const monMonth = ITALIAN_MONTHS[mon.getMonth()];
  const friMonth = ITALIAN_MONTHS[fri.getMonth()];
  if (mon.getMonth() === fri.getMonth()) {
    return `${mon.getDate()} – ${fri.getDate()} ${monMonth} ${mon.getFullYear()}`;
  }
  return `${mon.getDate()} ${monMonth} – ${fri.getDate()} ${friMonth} ${fri.getFullYear()}`;
}

export function formatTimeRange(startIso: string, endIso: string): string {
  const start = startIso.slice(11, 16);
  const end = endIso.slice(11, 16);
  return `${start} - ${end}`;
}

export function getMinutesFromStartOfDay(isoDateTime: string): number {
  const timePart = isoDateTime.slice(11, 16);
  const [hh, mm] = timePart.split(':').map(Number);
  return (hh || 0) * 60 + (mm || 0);
}
