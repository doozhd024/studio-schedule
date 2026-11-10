'use client';

import React from 'react';
import {
  ArtistFilter,
  ServiceFilter,
  ViewMode,
} from '@/types/schedule';
import {
  formatSerbianDate,
  formatSerbianMonthYear,
  formatShortSerbianDate,
  addDays,
  addMonths,
  getWeekDays,
  formatDateToISO,
} from '@/lib/dateUtils';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar,
  Layers,
  CalendarDays,
  Sparkles,
  RotateCcw,
} from 'lucide-react';

interface HeaderProps {
  currentDate: string;
  onDateChange: (newDate: string) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  artistFilter: ArtistFilter;
  onArtistFilterChange: (filter: ArtistFilter) => void;
  serviceFilter: ServiceFilter;
  onServiceFilterChange: (filter: ServiceFilter) => void;
  onOpenNewModal: () => void;
  onResetData: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentDate,
  onDateChange,
  viewMode,
  onViewModeChange,
  artistFilter,
  onArtistFilterChange,
  serviceFilter,
  onServiceFilterChange,
  onOpenNewModal,
  onResetData,
}) => {
  const handlePrev = () => {
    if (viewMode === 'month') {
      onDateChange(addMonths(currentDate, -1));
    } else if (viewMode === 'week') {
      onDateChange(addDays(currentDate, -7));
    } else {
      onDateChange(addDays(currentDate, -1));
    }
  };

  const handleNext = () => {
    if (viewMode === 'month') {
      onDateChange(addMonths(currentDate, 1));
    } else if (viewMode === 'week') {
      onDateChange(addDays(currentDate, 7));
    } else {
      onDateChange(addDays(currentDate, 1));
    }
  };

  const handleToday = () => onDateChange(formatDateToISO(new Date()));

  // Render title according to viewMode
  const renderDateTitle = () => {
    if (!currentDate) return 'Učitavanje...';
    if (viewMode === 'month') {
      return formatSerbianMonthYear(currentDate);
    }
    if (viewMode === 'week') {
      const week = getWeekDays(currentDate);
      const start = formatShortSerbianDate(week[0]);
      const end = formatShortSerbianDate(week[6]);
      return `Nedelja: ${start} — ${end}`;
    }
    return formatSerbianDate(currentDate);
  };

  return (
    <header className="sticky top-0 z-30 bg-zinc-950/90 backdrop-blur-xl border-b border-zinc-800/80 px-4 py-3.5 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-3">
        {/* Top line: Logo & Brand + New Appointment Button */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-zinc-800 to-zinc-950 border border-zinc-700/80 flex items-center justify-center font-black text-sm tracking-wider text-white shadow-md">
              IN
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-black tracking-tight text-white flex items-center gap-2">
                <span>STUDIO SCHEDULE</span>
                <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400">
                  Bojan &amp; Dunja
                </span>
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onResetData}
              title="Vrati demo podatke"
              className="p-2 rounded-xl text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 border border-zinc-800/80 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onOpenNewModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-gradient-to-r from-zinc-100 to-zinc-200 hover:from-white hover:to-zinc-100 text-zinc-950 font-bold text-xs sm:text-sm shadow-lg shadow-zinc-950/60 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Novi termin</span>
            </button>
          </div>
        </div>

        {/* Second line: Date Navigator + View Mode Toggle (Dan / Nedelja / Mesec) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
          {/* Date controls */}
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-zinc-900/90 border border-zinc-800 rounded-xl p-0.5">
              <button
                type="button"
                onClick={handlePrev}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                title="Prethodni period"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleToday}
                className="px-2.5 py-1 text-xs font-semibold text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
              >
                Danas
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                title="Sledeći period"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="text-sm font-semibold text-zinc-200 truncate">
              {renderDateTitle()}
            </div>
          </div>

          {/* View toggle (Dan / Nedelja / Mesec) */}
          <div className="flex items-center gap-1.5 self-start sm:self-auto">
            <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-1 flex items-center gap-1">
              <button
                type="button"
                onClick={() => onViewModeChange('day')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  viewMode === 'day'
                    ? 'bg-zinc-800 text-white shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                Dan
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange('week')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  viewMode === 'week'
                    ? 'bg-zinc-800 text-white shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                Nedelja
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange('month')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  viewMode === 'month'
                    ? 'bg-zinc-800 text-white shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <CalendarDays className="w-3.5 h-3.5" />
                Mesec
              </button>
            </div>
          </div>
        </div>

        {/* Third line: Quick Filters (Artist + Service) */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-zinc-900">
          {/* Artist filters */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onArtistFilterChange('all')}
              className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all border ${
                artistFilter === 'all'
                  ? 'bg-zinc-800 text-white border-zinc-600'
                  : 'bg-zinc-900/40 text-zinc-400 border-zinc-800/80 hover:text-zinc-200'
              }`}
            >
              Svi
            </button>

            <button
              type="button"
              onClick={() => onArtistFilterChange('bojan')}
              className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all border flex items-center gap-1.5 ${
                artistFilter === 'bojan'
                  ? 'bg-zinc-800 text-zinc-100 border-zinc-500 shadow-md shadow-zinc-950'
                  : 'bg-zinc-900/40 text-zinc-400 border-zinc-800/80 hover:text-zinc-200'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-zinc-300" />
              Bojan
            </button>

            <button
              type="button"
              onClick={() => onArtistFilterChange('dunja')}
              className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all border flex items-center gap-1.5 ${
                artistFilter === 'dunja'
                  ? 'bg-rose-950/70 text-rose-200 border-rose-500/80 shadow-md shadow-rose-950/40'
                  : 'bg-zinc-900/40 text-zinc-400 border-zinc-800/80 hover:text-rose-300'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
              Dunja
            </button>
          </div>

          <div className="h-4 w-px bg-zinc-800 mx-1 hidden sm:block" />

          {/* Service filters */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onServiceFilterChange('all')}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-medium transition-all border ${
                serviceFilter === 'all'
                  ? 'bg-zinc-800 text-zinc-200 border-zinc-700'
                  : 'text-zinc-400 border-transparent hover:text-zinc-300'
              }`}
            >
              Sve usluge
            </button>
            <button
              type="button"
              onClick={() => onServiceFilterChange('tattoo')}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-medium transition-all border flex items-center gap-1 ${
                serviceFilter === 'tattoo'
                  ? 'bg-amber-950/40 text-amber-300 border-amber-500/40'
                  : 'text-zinc-400 border-transparent hover:text-zinc-300'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              Tattoo
            </button>
            <button
              type="button"
              onClick={() => onServiceFilterChange('piercing')}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-medium transition-all border flex items-center gap-1 ${
                serviceFilter === 'piercing'
                  ? 'bg-rose-950/40 text-pink-300 border-pink-500/40'
                  : 'text-zinc-400 border-transparent hover:text-zinc-300'
              }`}
            >
              <Sparkles className="w-3 h-3 text-pink-400" />
              Pirsing
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
