import { Appointment } from '@/types/schedule';
import { formatDateToISO, addDays } from './dateUtils';

const STORAGE_KEY = 'studio_schedule_appointments_v1';

export function getSampleAppointments(): Appointment[] {
  const today = formatDateToISO(new Date());
  const tomorrow = addDays(today, 1);
  const dayAfter = addDays(today, 2);

  return [
    {
      id: 'demo-1',
      artist: 'bojan',
      service: 'tattoo',
      clientName: 'Nemanja R.',
      description: 'Geometrijski rukav - linije i dotwork',
      date: today,
      startTime: '11:00',
      durationMinutes: 240, // 4 hours
      createdAt: new Date().toISOString(),
    },
    {
      id: 'demo-2',
      artist: 'dunja',
      service: 'piercing',
      clientName: 'Milica S.',
      description: 'Nostril + Helix sa titanijumskim nakitom',
      date: today,
      startTime: '12:00',
      durationMinutes: 30,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'demo-3',
      artist: 'dunja',
      service: 'tattoo',
      clientName: 'Tamara K.',
      description: 'Cvetni motiv na podlaktici (fine line)',
      date: today,
      startTime: '14:00',
      durationMinutes: 120, // 2 hours
      createdAt: new Date().toISOString(),
    },
    {
      id: 'demo-4',
      artist: 'bojan',
      service: 'tattoo',
      clientName: 'Stefan M.',
      description: 'Japanski motiv - senčenje leđa',
      date: tomorrow,
      startTime: '12:00',
      durationMinutes: 300, // 5 hours
      createdAt: new Date().toISOString(),
    },
    {
      id: 'demo-5',
      artist: 'dunja',
      service: 'piercing',
      clientName: 'Anja V.',
      description: 'Septum pirsing',
      date: tomorrow,
      startTime: '13:00',
      durationMinutes: 30,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'demo-6',
      artist: 'dunja',
      service: 'tattoo',
      clientName: 'Sara D.',
      description: 'Minimalistički natpis na rebrima',
      date: dayAfter,
      startTime: '15:00',
      durationMinutes: 60,
      createdAt: new Date().toISOString(),
    },
  ];
}

export function loadAppointments(): Appointment[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = getSampleAppointments();
      saveAppointments(initial);
      return initial;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return getSampleAppointments();
    return parsed;
  } catch (err) {
    console.error('Failed to load appointments from localStorage', err);
    return getSampleAppointments();
  }
}

export function saveAppointments(appointments: Appointment[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
  } catch (err) {
    console.error('Failed to save appointments to localStorage', err);
  }
}

export function resetToDemoData(): Appointment[] {
  const initial = getSampleAppointments();
  saveAppointments(initial);
  return initial;
}
