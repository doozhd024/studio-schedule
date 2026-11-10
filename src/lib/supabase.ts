import { createClient } from '@supabase/supabase-js';
import { Appointment } from '@/types/schedule';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://irijrceqwaqlwelnaqiy.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_7sYpvfj3kDXmdvsgEPoH1g_zFkLWBqA';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface DbAppointment {
  id: string;
  artist: 'bojan' | 'dunja';
  service: 'tattoo' | 'piercing';
  client_name: string;
  description: string;
  date: string;
  start_time: string;
  duration_minutes: number;
  created_at?: string;
}

export function toAppModel(row: DbAppointment): Appointment {
  return {
    id: row.id,
    artist: row.artist,
    service: row.service,
    clientName: row.client_name,
    description: row.description || '',
    date: row.date,
    startTime: row.start_time,
    durationMinutes: row.duration_minutes,
    createdAt: row.created_at || new Date().toISOString(),
  };
}

export function toDbModel(app: Omit<Appointment, 'createdAt'> & { createdAt?: string }): DbAppointment {
  return {
    id: app.id,
    artist: app.artist,
    service: app.service,
    client_name: app.clientName,
    description: app.description || '',
    date: app.date,
    start_time: app.startTime,
    duration_minutes: app.durationMinutes,
  };
}

// Fetch all appointments
export async function fetchAppointments(): Promise<Appointment[]> {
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
  const dbRecord: DbAppointment = {
    id,
    artist: appointment.artist,
    service: appointment.service,
    client_name: appointment.clientName,
    description: appointment.description || '',
    date: appointment.date,
    start_time: appointment.startTime,
    duration_minutes: appointment.durationMinutes,
  };

  const { data, error } = await supabase
    .from('appointments')
    .upsert(dbRecord)
    .select()
    .single();

  if (error) {
    console.error('Error saving appointment to Supabase:', error);
    throw error;
  }

  return toAppModel(data);
}

// Delete an appointment
export async function deleteAppointmentFromDb(id: string): Promise<void> {
  const { error } = await supabase.from('appointments').delete().eq('id', id);
  if (error) {
    console.error('Error deleting appointment from Supabase:', error);
    throw error;
  }
}
