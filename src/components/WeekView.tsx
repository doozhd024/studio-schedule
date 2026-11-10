'use client';

import React from 'react';
import { Appointment, ArtistFilter, ServiceFilter, ARTISTS } from '@/types/schedule';
import { getWeekDays, formatShortSerbianDate, formatDateToISO, calculateEndTime } from '@/lib/dateUtils';
import { Sparkles, Plus } from 'lucide-react';

interface WeekViewProps {
  currentDate: string;
  appointments: Appointment[];
  artistFilter: ArtistFilter;
  serviceFilter: ServiceFilter;
  onSelectDate: (date: string) => void;
  onEdit: (appointment: Appointment) => void;
  onQuickAddForDate: (date: string) => void;
}

export const WeekView: React.FC<WeekViewProps> = ({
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

  const weekDays = currentDate ? getWeekDays(currentDate) : [];

  const filteredAppointments = appointments
    .filter((app) => (artistFilter === 'all' ? true : app.artist === artistFilter))
    .filter((app) => (serviceFilter === 'all' ? true : app.service === serviceFilter));

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6">
      <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
        {weekDays.map((dayISO) => {
          const isToday = dayISO === todayISO;
          const isSelected = dayISO === currentDate;
          const dayApps = filteredAppointments
            .filter((a) => a.date === dayISO)
            .sort((a, b) => a.startTime.localeCompare(b.startTime));

          return (
            <div
              key={dayISO}
              className={`flex flex-col rounded-2xl p-3 border transition-all min-h-[220px] ${
                isSelected
                  ? 'bg-zinc-900/90 border-zinc-600 shadow-xl'
                  : 'bg-zinc-950/60 border-zinc-850 hover:border-zinc-700'
              }`}
            >
              {/* Day column header */}
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-zinc-800">
                <button
                  type="button"
                  onClick={() => onSelectDate(dayISO)}
                  className="text-left group"
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-xs font-bold ${
                        isToday ? 'text-amber-400' : 'text-zinc-200 group-hover:text-white'
                      }`}
                    >
                      {formatShortSerbianDate(dayISO)}
                    </span>
                    {isToday && (
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                    )}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onQuickAddForDate(dayISO)}
                  className="p-1 rounded-md text-zinc-500 hover:text-white hover:bg-zinc-800 transition-colors"
                  title="Dodaj termin za ovaj dan"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Day appointments pill list */}
              <div className="space-y-2 flex-1">
                {dayApps.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-[11px] text-zinc-600 font-medium py-4">
                    Slobodno
                  </div>
                ) : (
                  dayApps.map((app) => {
                    const isDunja = app.artist === 'dunja';
                    const isTattoo = app.service === 'tattoo';
                    const endTime = calculateEndTime(app.startTime, app.durationMinutes);

                    return (
                      <div
                        key={app.id}
                        onClick={() => onEdit(app)}
                        className={`p-2 rounded-xl border text-left cursor-pointer transition-all ${
                          isDunja
                            ? 'bg-gradient-to-br from-zinc-900 to-rose-950/40 border-rose-500/30 hover:border-rose-400 text-rose-200'
                            : 'bg-zinc-900/90 border-zinc-800 hover:border-zinc-600 text-zinc-200'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[10px] mb-1">
                          <span
                            className={`font-bold flex items-center gap-1 ${
                              isDunja ? 'text-rose-300' : 'text-zinc-300'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                isDunja ? 'bg-rose-400' : 'bg-zinc-400'
                              }`}
                            />
                            {ARTISTS[app.artist].name}
                          </span>
                          <span className="text-zinc-500 font-mono">
                            {app.startTime}-{endTime}
                          </span>
                        </div>

                        <div className="font-semibold text-xs text-white truncate">
                          {app.clientName}
                        </div>

                        <div className="flex items-center justify-between mt-1 text-[10px] text-zinc-400">
                          <span className="truncate max-w-[90px]">{app.description}</span>
                          {isTattoo ? (
                            <span className="text-amber-400 font-medium">Tattoo</span>
                          ) : (
                            <span className="text-pink-400 font-medium flex items-center gap-0.5">
                              <Sparkles className="w-2.5 h-2.5" /> Pirs
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
