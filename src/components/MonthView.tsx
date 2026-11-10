'use client';

import React from 'react';
import { Appointment, ArtistFilter, ServiceFilter, ARTISTS } from '@/types/schedule';
import { getMonthGrid, formatDateToISO, formatSerbianMonthYear } from '@/lib/dateUtils';
import { Plus, Sparkles, CalendarDays } from 'lucide-react';

interface MonthViewProps {
  currentDate: string;
  appointments: Appointment[];
  artistFilter: ArtistFilter;
  serviceFilter: ServiceFilter;
  onSelectDate: (date: string) => void;
  onEdit: (appointment: Appointment) => void;
  onQuickAddForDate: (date: string) => void;
}

export const MonthView: React.FC<MonthViewProps> = ({
  currentDate,
  appointments,
  artistFilter,
  serviceFilter,
  onSelectDate,
  onEdit,
  onQuickAddForDate,
}) => {
  const [todayISO, setTodayISO] = React.useState<string>('');

  React.useEffect(() => {
    setTodayISO(formatDateToISO(new Date()));
  }, []);

  const gridDays = currentDate ? getMonthGrid(currentDate) : [];
  const currentMonthDate = currentDate || todayISO;

  const filteredAppointments = appointments
    .filter((app) => (artistFilter === 'all' ? true : app.artist === artistFilter))
    .filter((app) => (serviceFilter === 'all' ? true : app.service === serviceFilter));

  // Monthly stats
  const currentMonthPrefix = currentMonthDate ? currentMonthDate.slice(0, 7) : '';
  const monthAppointments = filteredAppointments.filter((a) => a.date.startsWith(currentMonthPrefix));
  const bojanMonthCount = monthAppointments.filter((a) => a.artist === 'bojan').length;
  const dunjaMonthCount = monthAppointments.filter((a) => a.artist === 'dunja').length;
  const tattooCount = monthAppointments.filter((a) => a.service === 'tattoo').length;
  const piercingCount = monthAppointments.filter((a) => a.service === 'piercing').length;

  const dayHeaders = ['Pon', 'Uto', 'Sre', 'Čet', 'Pet', 'Sub', 'Ned'];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 space-y-4">
      {/* Monthly summary KPI banner */}
      <div className="p-4 rounded-2xl bg-zinc-950/80 border border-zinc-850 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-zinc-400" />
          <span className="font-bold text-sm text-white">
            {formatSerbianMonthYear(currentDate || todayISO)}
          </span>
          <span className="text-zinc-500 font-medium">
            ({monthAppointments.length} ukupno termina)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Bojan stat */}
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 font-semibold">
            <span className="w-2 h-2 rounded-full bg-zinc-300" />
            Bojan: {bojanMonthCount}
          </span>

          {/* Dunja stat */}
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-rose-950/60 border border-rose-500/30 text-rose-300 font-semibold">
            <span className="w-2 h-2 rounded-full bg-rose-400" />
            Dunja: {dunjaMonthCount}
          </span>

          {/* Tattoo stat */}
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-950/40 border border-amber-500/30 text-amber-300 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            Tattoo: {tattooCount}
          </span>

          {/* Piercing stat */}
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-pink-950/40 border border-pink-500/30 text-pink-300 font-medium">
            <Sparkles className="w-3 h-3 text-pink-400" />
            Pirsing: {piercingCount}
          </span>
        </div>
      </div>

      {/* 7-column calendar grid */}
      <div className="rounded-3xl bg-zinc-950/60 border border-zinc-850 p-2 sm:p-4 overflow-hidden shadow-2xl">
        {/* Day name headers */}
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2 mb-2 text-center">
          {dayHeaders.map((dh) => (
            <div
              key={dh}
              className="py-1 text-xs font-bold uppercase tracking-wider text-zinc-400"
            >
              {dh}
            </div>
          ))}
        </div>

        {/* 42 cells grid */}
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {gridDays.map((gridDay) => {
            const isToday = gridDay.date === todayISO;
            const isSelected = gridDay.date === currentDate;
            const dayApps = filteredAppointments
              .filter((a) => a.date === gridDay.date)
              .sort((a, b) => a.startTime.localeCompare(b.startTime));

            return (
              <div
                key={gridDay.date}
                onClick={() => onSelectDate(gridDay.date)}
                className={`group min-h-[95px] sm:min-h-[125px] rounded-2xl p-1.5 sm:p-2.5 border transition-all flex flex-col justify-between cursor-pointer ${
                  isSelected
                    ? 'ring-2 ring-zinc-500 border-zinc-500 bg-zinc-900/90 shadow-lg'
                    : isToday
                    ? 'border-amber-500/50 bg-amber-950/15'
                    : gridDay.isCurrentMonth
                    ? 'border-zinc-850/80 bg-zinc-900/40 hover:bg-zinc-900/70 hover:border-zinc-700'
                    : 'border-zinc-900/50 bg-zinc-950/20 opacity-40 hover:opacity-75'
                }`}
              >
                {/* Date header inside cell */}
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1">
                    <span
                      className={`text-xs font-bold w-6 h-6 flex items-center justify-center rounded-lg transition-colors ${
                        isToday
                          ? 'bg-amber-400 text-zinc-950 font-black'
                          : isSelected
                          ? 'bg-zinc-700 text-white'
                          : gridDay.isCurrentMonth
                          ? 'text-zinc-300 group-hover:text-white'
                          : 'text-zinc-600'
                      }`}
                    >
                      {gridDay.dayNumber}
                    </span>
                    {dayApps.length > 0 && (
                      <span className="text-[10px] text-zinc-500 font-mono hidden sm:inline">
                        ({dayApps.length})
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onQuickAddForDate(gridDay.date);
                    }}
                    className="p-1 rounded-md text-zinc-500 hover:text-white hover:bg-zinc-800 opacity-0 group-hover:opacity-100 transition-all"
                    title="Dodaj termin za ovaj dan"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Day appointments preview */}
                <div className="space-y-1 flex-1 overflow-hidden">
                  {dayApps.slice(0, 2).map((app) => {
                    const isDunja = app.artist === 'dunja';
                    const artistConfig = ARTISTS[app.artist];

                    return (
                      <div
                        key={app.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          onEdit(app);
                        }}
                        className={`px-1.5 py-0.5 rounded-lg text-[10px] sm:text-[11px] truncate flex items-center gap-1 font-medium border transition-colors ${
                          isDunja
                            ? 'bg-rose-950/60 border-rose-500/40 text-rose-200 hover:border-rose-400'
                            : 'bg-zinc-800/90 border-zinc-700/60 text-zinc-200 hover:border-zinc-500'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${artistConfig.dotColor}`} />
                        <span className="font-semibold">{app.startTime}</span>
                        <span className="truncate">{app.clientName}</span>
                      </div>
                    );
                  })}

                  {dayApps.length > 2 && (
                    <div className="text-[10px] text-zinc-500 font-semibold px-1">
                      +{dayApps.length - 2} još...
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
