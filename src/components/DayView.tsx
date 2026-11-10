'use client';

import React from 'react';
import { Appointment, ArtistFilter, ServiceFilter, ARTISTS } from '@/types/schedule';
import { AppointmentCard } from './AppointmentCard';
import { Plus, CalendarX } from 'lucide-react';

interface DayViewProps {
  currentDate: string;
  appointments: Appointment[];
  artistFilter: ArtistFilter;
  serviceFilter: ServiceFilter;
  onEdit: (appointment: Appointment) => void;
  onDelete: (id: string) => void;
  onQuickAdd: (artist: 'bojan' | 'dunja') => void;
}

export const DayView: React.FC<DayViewProps> = ({
  currentDate,
  appointments,
  artistFilter,
  serviceFilter,
  onEdit,
  onDelete,
  onQuickAdd,
}) => {
  // Filter appointments for the current date and active filters
  const dayAppointments = appointments
    .filter((app) => app.date === currentDate)
    .filter((app) => (artistFilter === 'all' ? true : app.artist === artistFilter))
    .filter((app) => (serviceFilter === 'all' ? true : app.service === serviceFilter))
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const bojanApps = dayAppointments.filter((a) => a.artist === 'bojan');
  const dunjaApps = dayAppointments.filter((a) => a.artist === 'dunja');

  const showBojanColumn = artistFilter === 'all' || artistFilter === 'bojan';
  const showDunjaColumn = artistFilter === 'all' || artistFilter === 'dunja';

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6">
      {/* If no columns match or no appointments at all */}
      {dayAppointments.length === 0 && (
        <div className="mb-6 p-6 rounded-3xl bg-zinc-900/30 border border-zinc-800/80 text-center">
          <CalendarX className="w-8 h-8 text-zinc-600 mx-auto mb-2" />
          <h3 className="text-sm font-semibold text-zinc-300">Nema zakazanih termina za ovaj dan</h3>
          <p className="text-xs text-zinc-500 mt-1">
            Klikni na dugme &quot;+ Novi termin&quot; ili dodaj direktno u kolonu ispod.
          </p>
        </div>
      )}

      {/* Two columns: Bojan (Dark/Slate) and Dunja (Rose/Pink) */}
      <div
        className={`grid gap-6 ${
          showBojanColumn && showDunjaColumn ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
        }`}
      >
        {/* BOJAN'S COLUMN */}
        {showBojanColumn && (
          <section className="flex flex-col rounded-3xl bg-zinc-950/60 border border-zinc-800/80 p-4 sm:p-5 shadow-xl">
            {/* Column Header */}
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-zinc-800/80">
              <div className="flex items-center gap-2.5">
                <div className="w-3 h-3 rounded-full bg-zinc-300 shadow-[0_0_10px_rgba(255,255,255,0.4)]" />
                <div>
                  <h2 className="text-base font-bold text-white tracking-wide flex items-center gap-2">
                    <span>{ARTISTS.bojan.name}</span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700">
                      {bojanApps.length}
                    </span>
                  </h2>
                  <p className="text-[11px] text-zinc-500 font-medium">Tattoo &amp; Piercing</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onQuickAdd('bojan')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-zinc-800/90 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold border border-zinc-700 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Dodaj termin</span>
              </button>
            </div>

            {/* List of cards */}
            <div className="space-y-3.5 flex-1">
              {bojanApps.length === 0 ? (
                <div className="h-44 border border-dashed border-zinc-800 rounded-2xl flex flex-col items-center justify-center p-4 text-center">
                  <p className="text-xs text-zinc-500 font-medium">Bojan nema zakazanih termina</p>
                  <button
                    type="button"
                    onClick={() => onQuickAdd('bojan')}
                    className="mt-2 text-xs text-zinc-400 hover:text-zinc-200 font-semibold underline underline-offset-4"
                  >
                    + Zakaži za Bojana
                  </button>
                </div>
              ) : (
                bojanApps.map((app) => (
                  <AppointmentCard
                    key={app.id}
                    appointment={app}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                ))
              )}
            </div>
          </section>
        )}

        {/* DUNJA'S COLUMN */}
        {showDunjaColumn && (
          <section className="flex flex-col rounded-3xl bg-zinc-950/60 border border-rose-950/40 p-4 sm:p-5 shadow-xl relative overflow-hidden">
            {/* Subtle glow background for Dunja */}
            <div className="absolute top-0 right-0 w-48 h-48 bg-rose-500/5 blur-3xl pointer-events-none rounded-full" />

            {/* Column Header */}
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-zinc-800/80 relative z-10">
              <div className="flex items-center gap-2.5">
                <div className="w-3 h-3 rounded-full bg-rose-400 shadow-[0_0_12px_rgba(244,63,94,0.6)]" />
                <div>
                  <h2 className="text-base font-bold text-rose-100 tracking-wide flex items-center gap-2">
                    <span>{ARTISTS.dunja.name}</span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-rose-950/70 text-rose-300 border border-rose-500/40">
                      {dunjaApps.length}
                    </span>
                  </h2>
                  <p className="text-[11px] text-zinc-500 font-medium">Tattoo &amp; Piercing</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onQuickAdd('dunja')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-950/60 hover:bg-rose-900/60 text-rose-200 text-xs font-semibold border border-rose-500/40 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Dodaj termin</span>
              </button>
            </div>

            {/* List of cards */}
            <div className="space-y-3.5 flex-1 relative z-10">
              {dunjaApps.length === 0 ? (
                <div className="h-44 border border-dashed border-rose-950/50 rounded-2xl flex flex-col items-center justify-center p-4 text-center">
                  <p className="text-xs text-rose-400/60 font-medium">Dunja nema zakazanih termina</p>
                  <button
                    type="button"
                    onClick={() => onQuickAdd('dunja')}
                    className="mt-2 text-xs text-rose-400 hover:text-rose-300 font-semibold underline underline-offset-4"
                  >
                    + Zakaži za Dunju
                  </button>
                </div>
              ) : (
                dunjaApps.map((app) => (
                  <AppointmentCard
                    key={app.id}
                    appointment={app}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                ))
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
