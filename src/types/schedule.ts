export type Artist = 'bojan' | 'dunja';
export type ServiceType = 'tattoo' | 'piercing' | 'personal';

export type DurationOption = number;

export interface Appointment {
  id: string;
  artist: Artist;
  service: ServiceType;
  clientName: string;
  description: string;
  date: string; // Format: YYYY-MM-DD
  startTime: string; // Format: HH:mm
  durationMinutes: number;
  createdAt: string;
  personalCategory?: string;
}

export type ViewMode = 'day' | 'personal' | 'month';
export type ArtistFilter = 'all' | 'bojan' | 'dunja';
export type ServiceFilter = 'all' | 'tattoo' | 'piercing' | 'personal';

export const PERSONAL_SUGGESTIONS: string[] = [
  'Nokti',
  'Epilacija',
  'Trening',
  'Privatno',
  'Odmor',
];

export const DURATION_PRESETS: { value: DurationOption; label: string }[] = [
  { value: 30, label: '30 min' },
  { value: 60, label: '1 sat' },
  { value: 120, label: '2 sata' },
  { value: 180, label: '3 sata' },
  { value: 240, label: '4 sata' },
  { value: 300, label: '5 sati' },
  { value: 360, label: '6 sati' },
];

export const ARTISTS = {
  bojan: {
    id: 'bojan' as const,
    name: 'Bojan',
    tagline: 'Tattoo & Piercing',
    accentColor: 'zinc',
    badgeClass: 'bg-zinc-800 text-zinc-100 border-zinc-700',
    cardBorder: 'border-zinc-700/80 hover:border-zinc-500',
    cardBg: 'bg-gradient-to-br from-zinc-900/95 via-zinc-900/80 to-zinc-950/90',
    dotColor: 'bg-zinc-400',
    glow: 'shadow-[0_0_15px_rgba(113,113,122,0.15)]',
  },
  dunja: {
    id: 'dunja' as const,
    name: 'Dunja',
    tagline: 'Tattoo & Piercing',
    accentColor: 'rose',
    badgeClass: 'bg-rose-950/70 text-rose-300 border-rose-500/40',
    cardBorder: 'border-rose-500/30 hover:border-rose-400/60',
    cardBg: 'bg-gradient-to-br from-zinc-950/95 via-zinc-900/90 to-rose-950/30',
    dotColor: 'bg-rose-400',
    glow: 'shadow-[0_0_18px_rgba(244,63,94,0.15)]',
  },
} as const;
