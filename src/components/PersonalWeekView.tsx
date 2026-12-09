'use client';

import React, { useState, useEffect } from 'react';
import { Appointment, Artist, ARTISTS } from '@/types/schedule';
import {
  getUpcomingDays,
  parseISODate,
  formatDateToISO,
  calculateEndTime,
  formatDurationLabel,
  addDays,
} from '@/lib/dateUtils';
import { MonthView } from './MonthView';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar,
  Layers,
  Trash2,
} from 'lucide-react';

interface PersonalWeekViewProps {
  currentDate: string;
  onDateChange: (date: string) => void;
  appointments: Appointment[];
  onEdit: (appointment: Appointment) => void;
  onDelete?: (id: string) => void;
  onQuickAdd: (artist: Artist, date: string, defaultService?: 'personal' | 'tattoo') => void;
}

const MY_ARTIST_STORAGE_KEY = 'studio_schedule_my_artist_v1';

export const PersonalWeekView: React.FC<PersonalWeekViewProps> = ({
  currentDate,
  onDateChange,
  appointments,
  onEdit,
  onDelete,
  onQuickAdd,
}) => {
  const [selectedArtist, setSelectedArtist] = useState<Artist | 'all'>('dunja');
  const [todayISO, setTodayISO] = useState<string>('');
  const [subView, setSubView] = useState<'week' | 'month'>('week'); // 'week' = 7 dana, 'month' = mesečni sa obavezama

  useEffect(() => {
    setTodayISO(formatDateToISO(new Date()));
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(MY_ARTIST_STORAGE_KEY) as Artist | 'all' | null;
      if (saved && (saved === 'dunja' || saved === 'bojan' || saved === 'all')) {
        setSelectedArtist(saved);
      }
    }
  }, []);

  const handleSelectArtist = (artist: Artist | 'all') => {
    setSelectedArtist(artist);
    if (typeof window !== 'undefined') {
      localStorage.setItem(MY_ARTIST_STORAGE_KEY, artist);
    }
  };

  const activeDate = currentDate || todayISO;
  // Rolling 7 days starting directly from activeDate (Danas is on top!)
  const rollingDays = activeDate ? getUpcomingDays(activeDate, 7) : [];

  const handlePrevPeriod = () => onDateChange(addDays(activeDate, -7));
  const handleNextPeriod = () => onDateChange(addDays(activeDate, 7));
  const handleBackToToday = () => onDateChange(formatDateToISO(new Date()));

  // Serbian day name translations
  const getSerbianDayName = (dateStr: string) => {
    const d = parseISODate(dateStr);
    const names = ['Nedelja', 'Ponedeljak', 'Utorak', 'Sreda', 'Četvrtak', 'Petak', 'Subota'];
    return names[d.getDay()];
  };

  const getSerbianShortDate = (dateStr: string) => {
    const d = parseISODate(dateStr);
    return `${d.getDate()}.${d.getMonth() + 1}.`;
  };

  const isViewingCurrent = !currentDate || currentDate === todayISO;

  const firstDayFormatted = rollingDays.length > 0 ? getSerbianShortDate(rollingDays[0]) : '';
  const lastDayFormatted = rollingDays.length > 0 ? getSerbianShortDate(rollingDays[rollingDays.length - 1]) : '';
  const weekRangeLabel = firstDayFormatted && lastDayFormatted ? `${firstDayFormatted} — ${lastDayFormatted}` : '';

  // Filtered appointments for the chosen artist (includes BOTH clients and personal)
  const personalScopeAppointments = appointments.filter((a) =>
    selectedArtist === 'all' ? true : a.artist === selectedArtist
  );

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 py-4 space-y-4">
      {/* Top Banner: Artist Switcher (Dunja / Bojan / Oboje) + SubView toggle (7 dana / Mesec) */}
      <div className="p-3 sm:p-4 rounded-3xl bg-zinc-950/80 border border-zinc-800/80 space-y-3 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-1.5">
              <span>LIČNI PLANER</span>
              <span className="text-[10px] text-zinc-400 font-normal hidden sm:inline">
                (poslovni termini i privatne obaveze na jednom mestu)
              </span>
            </h2>
            <p className="text-[11px] text-zinc-400">
              Zapamćeno na ovom telefonu:{' '}
              <span className="text-white font-semibold capitalize">
                {selectedArtist === 'all' ? 'Svi rasporedi' : selectedArtist}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              onQuickAdd(
                selectedArtist === 'all' ? 'dunja' : selectedArtist,
                currentDate || todayISO,
                'personal'
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-950/80 border border-purple-500/50 hover:bg-purple-900/90 text-purple-200 text-xs font-bold transition-all shadow-md shadow-purple-950/40 active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Moje vreme</span>
          </button>
        </div>

        {/* Large touch targets for selecting artist on phone */}
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2 bg-zinc-900/90 p-1 rounded-2xl border border-zinc-800">
          <button
            type="button"
            onClick={() => handleSelectArtist('dunja')}
            className={`py-2 px-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all ${
              selectedArtist === 'dunja'
                ? 'bg-rose-950/90 text-rose-200 border border-rose-500/80 shadow-md shadow-rose-950/50'
                : 'text-zinc-400 hover:text-rose-300'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-rose-400 flex-shrink-0" />
            <span>Dunja</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectArtist('bojan')}
            className={`py-2 px-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all ${
              selectedArtist === 'bojan'
                ? 'bg-zinc-800 text-white border border-zinc-500 shadow-md shadow-zinc-950/80'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-zinc-300 flex-shrink-0" />
            <span>Bojan</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectArtist('all')}
            className={`py-2 px-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all ${
              selectedArtist === 'all'
                ? 'bg-zinc-800 text-zinc-100 border border-zinc-600 shadow-md'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <span>Oboje</span>
          </button>
        </div>

        {/* Sub-view Switcher: [ 7 dana ] vs [ Mesečni ] */}
        <div className="flex items-center justify-between pt-1 border-t border-zinc-900 text-xs">
          <div className="flex items-center bg-zinc-900 p-0.5 rounded-xl border border-zinc-800">
            <button
              type="button"
              onClick={() => setSubView('week')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                subView === 'week'
                  ? 'bg-zinc-800 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Layers className="w-3 h-3" />
              <span>7 dana</span>
            </button>
            <button
              type="button"
              onClick={() => setSubView('month')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                subView === 'month'
                  ? 'bg-purple-950/80 border border-purple-500/40 text-purple-200 shadow-sm'
                  : 'text-zinc-400 hover:text-purple-300'
              }`}
            >
              <Calendar className="w-3 h-3" />
              <span>Mesečni</span>
            </button>
          </div>

          {/* If in 7 days mode, show period navigator with date range between arrows */}
          {subView === 'week' && (
            <div className="flex items-center gap-1.5">
              {!isViewingCurrent && (
                <button
                  type="button"
                  onClick={handleBackToToday}
                  className="px-2 py-1 rounded-lg bg-amber-950/40 border border-amber-500/30 text-amber-300 font-semibold transition-colors text-[11px]"
                  title="Vrati se na danas"
                >
                  Danas
                </button>
              )}

              <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-xl p-0.5">
                <button
                  type="button"
                  onClick={handlePrevPeriod}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                  title="Prethodnih 7 dana"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>

                <span className="px-2 text-[11px] font-bold text-zinc-200 whitespace-nowrap">
                  {weekRangeLabel}
                </span>

                <button
                  type="button"
                  onClick={handleNextPeriod}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                  title="Sledećih 7 dana"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Content: Either 7 Days Rolling View OR Personal Month View with appointments + personal blocks */}
      {subView === 'month' ? (
        <div className="animate-in fade-in duration-150">
          <MonthView
            currentDate={currentDate}
            appointments={personalScopeAppointments}
            artistFilter="all"
            serviceFilter="all"
            onSelectDate={onDateChange}
            onEdit={onEdit}
            onDelete={onDelete}
            onQuickAddForDate={(d) => {
              const activeArtist: Artist = selectedArtist === 'bojan' ? 'bojan' : 'dunja';
              onQuickAdd(activeArtist, d, 'personal');
            }}
          />
        </div>
      ) : (
        /* 7 Days Vertical Mobile Cards - Starting with Today on Top */
        <div className="space-y-3 animate-in fade-in duration-150">
          {rollingDays.map((dayDate) => {
            const isToday = dayDate === todayISO;
            const dayName = getSerbianDayName(dayDate);
            const shortDate = getSerbianShortDate(dayDate);

            const dayApps = appointments
              .filter((a) => a.date === dayDate)
              .filter((a) => (selectedArtist === 'all' ? true : a.artist === selectedArtist))
              .sort((a, b) => a.startTime.localeCompare(b.startTime));

            const activeArtistForDay: Artist = selectedArtist === 'bojan' ? 'bojan' : 'dunja';

            return (
              <div
                key={dayDate}
                className={`rounded-3xl p-3.5 sm:p-4 border transition-all ${
                  isToday
                    ? 'bg-gradient-to-b from-zinc-900/90 to-zinc-950/90 border-amber-400/50 shadow-lg shadow-amber-950/15'
                    : 'bg-zinc-950/60 border-zinc-850 hover:border-zinc-700'
                }`}
              >
                {/* Day Header */}
                <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-zinc-900">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs sm:text-sm px-2.5 py-1 rounded-xl transition-all ${
                        isToday
                          ? 'bg-amber-400 text-zinc-950 font-semibold shadow-sm'
                          : 'bg-zinc-900 text-zinc-300 font-medium border border-zinc-800'
                      }`}
                    >
                      {dayName}
                    </span>
                    <span
                      className={`text-xs sm:text-sm ${
                        isToday ? 'font-semibold text-zinc-200' : 'font-medium text-zinc-400'
                      }`}
                    >
                      {shortDate}
                    </span>
                    {isToday && (
                      <span className="text-[10px] uppercase font-semibold tracking-wider text-amber-300 px-1.5 py-0.5 rounded-md bg-amber-950/50 border border-amber-500/30">
                        Danas
                      </span>
                    )}
                  </div>

                  {/* Day Quick Add Buttons */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onQuickAdd(activeArtistForDay, dayDate, 'personal')}
                      className="px-2 py-1 rounded-lg bg-purple-950/60 hover:bg-purple-900/80 border border-purple-500/40 text-purple-200 text-[11px] font-semibold transition-colors flex items-center gap-1"
                      title="Upiši ličnu obavezu za ovaj dan"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Lično</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onQuickAdd(activeArtistForDay, dayDate, 'tattoo')}
                      className="p-1 sm:px-2 sm:py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-[11px] font-semibold transition-colors flex items-center gap-1"
                      title="Upiši termin za klijenta"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Klijent</span>
                    </button>
                  </div>
                </div>

                {/* Day Appointments / Personal blocks */}
                {dayApps.length === 0 ? (
                  <div className="py-2.5 px-3 text-center rounded-2xl bg-zinc-900/20 border border-dashed border-zinc-850/80 text-zinc-400 text-xs">
                    Slobodan dan — nema zakazanih termina ni obaveza
                  </div>
                ) : (
                  <div className="space-y-2">
                    {dayApps.map((app) => {
                      const isPersonal = app.service === 'personal';
                      const isDunja = app.artist === 'dunja';
                      const endTime = calculateEndTime(app.startTime, app.durationMinutes);
                      const artistConfig = ARTISTS[app.artist];

                      return (
                        <div
                          key={app.id}
                          onClick={() => onEdit(app)}
                          className={`p-2.5 sm:p-3 rounded-2xl border cursor-pointer transition-all active:scale-[0.99] flex items-center justify-between gap-2 ${
                            isPersonal
                              ? 'bg-purple-950/40 border-purple-500/40 hover:border-purple-400/70'
                              : isDunja
                              ? 'bg-rose-950/30 border-rose-500/30 hover:border-rose-400/60'
                              : 'bg-zinc-900/70 border-zinc-800 hover:border-zinc-700'
                          }`}
                        >
                          {/* Time & Title */}
                          <div className="flex items-center gap-2.5 min-w-0">
                            {/* Time badge */}
                            <div className="flex-shrink-0 text-center px-2 py-1 rounded-xl bg-zinc-950/80 border border-zinc-800/80">
                              <span className="text-xs font-black text-white block">{app.startTime}</span>
                              <span className="text-[9px] text-zinc-400 block">{endTime}</span>
                            </div>

                            {/* Content */}
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span
                                  className={`text-xs sm:text-sm font-bold truncate ${
                                    isPersonal ? 'text-purple-200' : 'text-zinc-100'
                                  }`}
                                >
                                  {app.clientName}
                                </span>

                                {/* Small artist chip if 'all' is selected */}
                                {selectedArtist === 'all' && (
                                  <span
                                    className={`text-[9px] font-semibold px-1.5 py-0.2 rounded border ${artistConfig.badgeClass}`}
                                  >
                                    {artistConfig.name}
                                  </span>
                                )}

                                {/* Service tag */}
                                <span
                                  className={`text-[10px] font-medium px-1.5 py-0.2 rounded ${
                                    isPersonal
                                      ? 'bg-purple-500/20 text-purple-300'
                                      : app.service === 'tattoo'
                                      ? 'bg-amber-950/40 text-amber-300'
                                      : 'bg-pink-950/40 text-pink-300'
                                  }`}
                                >
                                  {isPersonal ? 'Lično' : app.service === 'tattoo' ? 'Tattoo' : 'Pirsing'}
                                </span>
                              </div>

                              {app.description && (
                                <p className="text-[11px] text-zinc-400 truncate mt-0.5">
                                  {app.description}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Duration badge & Delete button */}
                          <div className="flex-shrink-0 flex items-center gap-1 sm:gap-1.5 text-right">
                            <span className="text-[11px] font-semibold text-zinc-400 px-2 py-0.5 rounded-lg bg-zinc-900 border border-zinc-800">
                              {formatDurationLabel(app.durationMinutes)}
                            </span>
                            {onDelete && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onDelete(app.id);
                                }}
                                className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-950/40 active:scale-95 transition-colors"
                                title="Obriši"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
