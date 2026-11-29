/**
 * Utility functions for date manipulation and formatting
 */

export function formatDateToISO(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseISODate(isoString: string): Date {
  if (!isoString) return new Date(2026, 0, 1);
  const parts = isoString.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return new Date(2026, 0, 1);
  const [year, month, day] = parts;
  return new Date(year, month - 1, day);
}

export function formatSerbianDate(dateString: string): string {
  const date = parseISODate(dateString);
  const days = ['Nedelja', 'Ponedeljak', 'Utorak', 'Sreda', 'Četvrtak', 'Petak', 'Subota'];
  const months = [
    'januar', 'februar', 'mart', 'april', 'maj', 'jun',
    'jul', 'avgust', 'septembar', 'oktobar', 'novembar', 'decembar'
  ];
  const dayName = days[date.getDay()];
  const day = date.getDate();
  const monthName = months[date.getMonth()];
  const year = date.getFullYear();

  return `${dayName}, ${day}. ${monthName} ${year}.`;
}

export function formatShortSerbianDate(dateString: string): string {
  const date = parseISODate(dateString);
  const days = ['Ned', 'Pon', 'Uto', 'Sre', 'Čet', 'Pet', 'Sub'];
  const dayName = days[date.getDay()];
  const day = date.getDate();
  const month = date.getMonth() + 1;

  return `${dayName} ${day}.${month}.`;
}

export function addDays(dateString: string, daysToAdd: number): string {
  const date = parseISODate(dateString);
  date.setDate(date.getDate() + daysToAdd);
  return formatDateToISO(date);
}

export function getWeekDays(dateString: string): string[] {
  const current = parseISODate(dateString);
  const dayOfWeek = current.getDay(); // 0 is Sunday, 1 is Monday...
  // Convert to Monday = 0, Sunday = 6
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(current);
  monday.setDate(current.getDate() + diffToMonday);

  const week: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    week.push(formatDateToISO(d));
  }
  return week;
}

export function getUpcomingDays(startDateString: string, count: number = 7): string[] {
  const start = parseISODate(startDateString);
  const days: string[] = [];
  for (let i = 0; i < count; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    days.push(formatDateToISO(d));
  }
  return days;
}

export function calculateEndTime(startTime: string, durationMinutes: number): string {
  const [hours, minutes] = startTime.split(':').map(Number);
  const totalMinutes = hours * 60 + minutes + durationMinutes;
  const endHours = Math.floor(totalMinutes / 60) % 24;
  const endMinutes = totalMinutes % 60;
  return `${String(endHours).padStart(2, '0')}:${String(endMinutes).padStart(2, '0')}`;
}

export function timeStringToMinutes(timeStr: string): number {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return (hours || 0) * 60 + (minutes || 0);
}

export interface ConflictCheckResult {
  hasConflict: boolean;
  conflictingAppointment?: {
    clientName: string;
    startTime: string;
    endTime: string;
    isPersonal: boolean;
  };
}

export function checkAppointmentConflict(
  appointments: {
    id: string;
    artist: string;
    date: string;
    startTime: string;
    durationMinutes: number;
    clientName: string;
    service?: string;
  }[],
  params: {
    id?: string;
    artist: string;
    date: string;
    startTime: string;
    durationMinutes: number;
  }
): ConflictCheckResult {
  const newStart = timeStringToMinutes(params.startTime);
  const newEnd = newStart + params.durationMinutes;

  for (const app of appointments) {
    // Ako menjamo postojeći termin, preskačemo ga u poređenju sa samim sobom
    if (params.id && app.id === params.id) continue;

    // Proveravamo samo istog umetnika i isti dan
    if (app.artist !== params.artist || app.date !== params.date) continue;

    const existingStart = timeStringToMinutes(app.startTime);
    const existingEnd = existingStart + app.durationMinutes;

    // Dva intervala se preklapaju ako: newStart < existingEnd && newEnd > existingStart
    if (newStart < existingEnd && newEnd > existingStart) {
      const existingEndTimeStr = calculateEndTime(app.startTime, app.durationMinutes);
      return {
        hasConflict: true,
        conflictingAppointment: {
          clientName: app.clientName,
          startTime: app.startTime,
          endTime: existingEndTimeStr,
          isPersonal: app.service === 'personal',
        },
      };
    }
  }

  return { hasConflict: false };
}

export function formatDurationLabel(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  if (remaining === 0) return `${hours}h`;
  return `${hours}h ${remaining}m`;
}

export function formatSerbianMonthYear(dateString: string): string {
  const date = parseISODate(dateString);
  const months = [
    'Januar', 'Februar', 'Mart', 'April', 'Maj', 'Jun',
    'Jul', 'Avgust', 'Septembar', 'Oktobar', 'Novembar', 'Decembar'
  ];
  return `${months[date.getMonth()]} ${date.getFullYear()}.`;
}

export function formatShortMonth(dateString: string): string {
  const date = parseISODate(dateString);
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Maj', 'Jun',
    'Jul', 'Avg', 'Sep', 'Okt', 'Nov', 'Dec'
  ];
  return `${months[date.getMonth()]}`;
}

export function formatShortMonthYear(dateString: string): string {
  const date = parseISODate(dateString);
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Maj', 'Jun',
    'Jul', 'Avg', 'Sep', 'Okt', 'Nov', 'Dec'
  ];
  const yearShort = String(date.getFullYear()).slice(2);
  return `${months[date.getMonth()]} '${yearShort}`;
}

export function formatFullMonthShortYear(dateString: string): string {
  const date = parseISODate(dateString);
  const months = [
    'Januar', 'Februar', 'Mart', 'April', 'Maj', 'Jun',
    'Jul', 'Avgust', 'Septembar', 'Oktobar', 'Novembar', 'Decembar'
  ];
  const yearShort = String(date.getFullYear()).slice(2);
  return `${months[date.getMonth()]} '${yearShort}`;
}

export function formatMonthRange(firstDateStr: string, lastDateStr: string): string {
  if (!firstDateStr || !lastDateStr) return '';
  const d1 = parseISODate(firstDateStr);
  const d2 = parseISODate(lastDateStr);
  const months = [
    'Januar', 'Februar', 'Mart', 'April', 'Maj', 'Jun',
    'Jul', 'Avgust', 'Septembar', 'Oktobar', 'Novembar', 'Decembar'
  ];
  const m1 = months[d1.getMonth()];
  const m2 = months[d2.getMonth()];
  const y1 = String(d1.getFullYear()).slice(2);
  const y2 = String(d2.getFullYear()).slice(2);

  // Ako su iste godine: "Novembar — Decembar '26"
  if (y1 === y2) {
    return `${m1} — ${m2} '${y1}`;
  }
  // Ako prebacuje u novu godinu: "Nov '26 — Feb '27"
  const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'Maj', 'Jun', 'Jul', 'Avg', 'Sep', 'Okt', 'Nov', 'Dec'];
  return `${shortMonths[d1.getMonth()]} '${y1} — ${shortMonths[d2.getMonth()]} '${y2}`;
}

export function addMonths(dateString: string, monthsToAdd: number): string {
  const date = parseISODate(dateString);
  // Always anchor to 1st of month to avoid overflow on 29th, 30th, 31st (e.g. Feb 29 -> March 1)
  const targetYear = date.getFullYear();
  const targetMonth = date.getMonth() + monthsToAdd;
  const target = new Date(targetYear, targetMonth, 1);
  return formatDateToISO(target);
}

export interface MonthGridDay {
  date: string;
  isCurrentMonth: boolean;
  dayNumber: number;
}

export function getMonthGrid(dateString: string): MonthGridDay[] {
  const date = parseISODate(dateString);
  const year = date.getFullYear();
  const month = date.getMonth();

  // First day of current month
  const firstDay = new Date(year, month, 1);
  const dayOfWeek = firstDay.getDay(); // 0 is Sunday, 1 is Mon...
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  // Starting cell in the 7-column calendar
  const startDay = new Date(firstDay);
  startDay.setDate(firstDay.getDate() + diffToMonday);

  const days: MonthGridDay[] = [];
  // Standard 6 rows * 7 columns = 42 cells for complete alignment
  for (let i = 0; i < 42; i++) {
    const current = new Date(startDay);
    current.setDate(startDay.getDate() + i);

    days.push({
      date: formatDateToISO(current),
      isCurrentMonth: current.getMonth() === month,
      dayNumber: current.getDate(),
    });
  }

  return days;
}
