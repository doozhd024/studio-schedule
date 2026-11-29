import { createClient } from '@supabase/supabase-js';
import { Appointment, ServiceType } from '@/types/schedule';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://irijrceqwaqlwelnaqiy.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_7sYpvfj3kDXmdvsgEPoH1g_zFkLWBqA';

export const isDevMock = process.env.NEXT_PUBLIC_DEV_MOCK === 'true';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface DbAppointment {
  id: string;
  artist: 'bojan' | 'dunja';
  service: string; // 'tattoo' | 'piercing' | 'personal'
  client_name: string;
  description: string;
  date: string;
  start_time: string;
  duration_minutes: number;
  created_at?: string;
}

const PERSONAL_PREFIX = '[Moje vreme] ';

export function toAppModel(row: DbAppointment): Appointment {
  const isPersonalByService = row.service === 'personal';
  const isPersonalByName = row.client_name?.startsWith(PERSONAL_PREFIX);
  const isPersonalByDesc = row.description?.startsWith('[PERSONAL]');

  const isPersonal = isPersonalByService || isPersonalByName || isPersonalByDesc;
  const cleanClientName = isPersonalByName
    ? row.client_name.replace(PERSONAL_PREFIX, '')
    : row.client_name;

  return {
    id: row.id,
    artist: row.artist,
    service: (isPersonal ? 'personal' : (row.service as ServiceType)) || 'tattoo',
    clientName: cleanClientName,
    description: row.description || '',
    date: row.date,
    startTime: row.start_time,
    durationMinutes: row.duration_minutes,
    createdAt: row.created_at || new Date().toISOString(),
  };
}

export function toDbModel(app: Omit<Appointment, 'createdAt'> & { createdAt?: string }): DbAppointment {
  const isPersonal = app.service === 'personal';

  return {
    id: app.id,
    artist: app.artist,
    // Use 'personal' or fallback if necessary
    service: app.service,
    client_name: isPersonal ? `${PERSONAL_PREFIX}${app.clientName}` : app.clientName,
    description: app.description || '',
    date: app.date,
    start_time: app.startTime,
    duration_minutes: app.durationMinutes,
  };
}

// In-memory dev mock storage for absolute database safety during development
const DEV_MOCK_STORAGE_KEY = 'studio_schedule_dev_mock_v1';

function loadDevMockAppointments(): Appointment[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(DEV_MOCK_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to read dev mock storage:', err);
  }
  return [
    {
      id: 'mock-1',
      artist: 'dunja',
      service: 'tattoo',
      clientName: 'Milica S.',
      description: 'Cvetni motiv na podlaktici',
      date: new Date().toISOString().slice(0, 10),
      startTime: '11:00',
      durationMinutes: 120,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'mock-2',
      artist: 'dunja',
      service: 'personal',
      clientName: 'Nokti',
      description: 'Salon Lepote',
      date: new Date().toISOString().slice(0, 10),
      startTime: '14:30',
      durationMinutes: 90,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'mock-3',
      artist: 'bojan',
      service: 'tattoo',
      clientName: 'Nemanja R.',
      description: 'Geometrijski rukav',
      date: new Date().toISOString().slice(0, 10),
      startTime: '12:00',
      durationMinutes: 240,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'mock-4',
      artist: 'bojan',
      service: 'personal',
      clientName: 'Trening',
      description: 'Gym',
      date: new Date().toISOString().slice(0, 10),
      startTime: '17:00',
      durationMinutes: 60,
      createdAt: new Date().toISOString(),
    },
  ];
}

function saveDevMockAppointments(apps: Appointment[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(DEV_MOCK_STORAGE_KEY, JSON.stringify(apps));
  } catch (err) {
    console.error('Failed to write dev mock storage:', err);
  }
}

// Fetch all appointments
export async function fetchAppointments(): Promise<Appointment[]> {
  if (isDevMock) {
    console.info('🛡️ DEV MOCK AKTIVAN: Čitanje iz lokalne memorije, produkciona baza je zaštićena.');
    return loadDevMockAppointments();
  }

  const { data, error } = await supabase
    .from('appointments')
    .select('*')
    .order('start_time', { ascending: true });

  if (error) {
    console.error('Error fetching appointments from Supabase:', error);
    throw error;
  }

  return (data || []).map(toAppModel);
}

// Upsert (insert or update) an appointment
export async function saveAppointmentToDb(
  appointment: Omit<Appointment, 'id' | 'createdAt'> & { id?: string }
): Promise<Appointment> {
  const id = appointment.id || `app-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const fullApp: Appointment = {
    ...appointment,
    id,
    createdAt: new Date().toISOString(),
  };

  if (isDevMock) {
    console.info('🛡️ DEV MOCK AKTIVAN: Čuvanje u lokalnoj memoriji, baza nije dirnuta.');
    const current = loadDevMockAppointments();
    const exists = current.some((a) => a.id === id);
    const updated = exists ? current.map((a) => (a.id === id ? fullApp : a)) : [...current, fullApp];
    saveDevMockAppointments(updated);
    return fullApp;
  }

  // Live Supabase path with safe fallback
  const dbRecord = toDbModel(fullApp);

  try {
    const { data, error } = await supabase
      .from('appointments')
      .upsert(dbRecord)
      .select()
      .single();

    if (error) {
      // If service 'personal' failed due to a check constraint, fallback to 'tattoo' with [Moje vreme] prefix
      if (error.code === '23514' && dbRecord.service === 'personal') {
        console.warn('Postgres constraint detected on service column, falling back to safe representation.');
        const fallbackRecord = { ...dbRecord, service: 'tattoo' };
        const { data: fallbackData, error: fallbackError } = await supabase
          .from('appointments')
          .upsert(fallbackRecord)
          .select()
          .single();

        if (fallbackError) throw fallbackError;
        return toAppModel(fallbackData);
      }
      throw error;
    }

    return toAppModel(data);
  } catch (err) {
    console.error('Error saving appointment to Supabase:', err);
    throw err;
  }
}

// Delete an appointment
export async function deleteAppointmentFromDb(id: string): Promise<void> {
  if (isDevMock) {
    console.info('🛡️ DEV MOCK AKTIVAN: Brisanje iz lokalne memorije, baza nije dirnuta.');
    const current = loadDevMockAppointments();
    saveDevMockAppointments(current.filter((a) => a.id !== id));
    return;
  }

  const { error } = await supabase.from('appointments').delete().eq('id', id);
  if (error) {
    console.error('Error deleting appointment from Supabase:', error);
    throw error;
  }
}
