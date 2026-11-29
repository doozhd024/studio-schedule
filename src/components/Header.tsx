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
  addDays,
  addMonths,
  formatDateToISO,
  formatShortMonthYear,
} from '@/lib/dateUtils';
import { isDevMock } from '@/lib/supabase';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar,
  CalendarDays,
  Sparkles,
  RotateCcw,
  UserCheck,
  ShieldCheck,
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
  const [todayISO, setTodayISO] = React.useState<string>('');
  const activeMonthButtonRef = React.useRef<HTMLButtonElement | null>(null);

  React.useEffect(() => {
    setTodayISO(formatDateToISO(new Date()));
  }, []);

  // Auto-scroll the horizontal months bar so the current/selected month is immediately visible
  React.useEffect(() => {
    if (viewMode === 'month' && activeMonthButtonRef.current) {
      activeMonthButtonRef.current.scrollIntoView({
        behavior: 'smooth',
        inline: 'start',
        block: 'nearest',
      });
    }
  }, [viewMode, currentDate]);

  const handlePrev = () => {
    const base = currentDate || todayISO;
    if (!base) return;
    if (viewMode === 'month') {
      onDateChange(addMonths(base, -1));
    } else if (viewMode === 'personal') {
      onDateChange(addDays(base, -7));
    } else {
      onDateChange(addDays(base, -1));
    }
  };

  const handleNext = () => {
    const base = currentDate || todayISO;
    if (!base) return;
    if (viewMode === 'month') {
      onDateChange(addMonths(base, 1));
    } else if (viewMode === 'personal') {
      onDateChange(addDays(base, 7));
    } else {
      onDateChange(addDays(base, 1));
    }
  };

  const handleToday = () => {
    const today = todayISO || formatDateToISO(new Date());
    onDateChange(today);
  };

  // Render title according to viewMode
  const renderDateTitle = () => {
    const active = currentDate || todayISO;
    if (!active) return 'Učitavanje...';
    if (viewMode === 'month') {
      return `Posao — ${formatSerbianMonthYear(active)}`;
    }
    if (viewMode === 'personal') {
      return 'Lični planer';
    }
    return formatSerbianDate(active);
  };

  // Generate quick jump buttons for Month view (6 months in past + current + 12 months ahead)
  const quickMonths: { label: string; date: string }[] = [];
  if (viewMode === 'month' && (todayISO || currentDate)) {
    const anchor = todayISO || currentDate;
    // -6 months to +12 months
    for (let offset = -6; offset <= 12; offset++) {
      const targetDate = addMonths(anchor, offset);
      quickMonths.push({
        label: formatShortMonthYear(targetDate),
        date: targetDate,
      });
    }
  }

  return (
    <header className="sticky top-0 z-30 bg-zinc-950/90 backdrop-blur-xl border-b border-zinc-800/80 px-3 py-3 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-2.5 sm:space-y-3">
        {/* Top line: Logo & Brand + Safety indicator + New Appointment Button */}
        <div className="flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2">
            <div>
              <h1 className="text-sm sm:text-lg font-black tracking-tight text-white flex items-center gap-1.5 sm:gap-2">
                <span>RASPORED</span>
                <span className="text-[9px] sm:text-[10px] uppercase font-bold tracking-widest px-1.5 sm:px-2 py-0.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400">
                  Bojan &amp; Dunja
                </span>
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {isDevMock && (
              <span
                title="Produkciona baza je zaštićena: radite u lokalnom mock režimu"
                className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-950/50 border border-amber-500/40 text-amber-300 text-[11px] font-bold"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                <span>DEV MOCK (Baza zaštićena)</span>
              </span>
            )}

            <button
              type="button"
              onClick={onResetData}
              title="Osveži kalendar"
              className="p-1.5 sm:p-2 rounded-xl text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 border border-zinc-800/80 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>

            <button
              type="button"
              onClick={onOpenNewModal}
              className="inline-flex items-center gap-1 sm:gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2.5 rounded-xl bg-gradient-to-r from-zinc-100 to-zinc-200 hover:from-white hover:to-zinc-100 text-zinc-950 font-bold text-xs sm:text-sm shadow-lg shadow-zinc-950/60 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
              <span>Novi termin</span>
            </button>
          </div>
        </div>

        {/* Second line: Date Navigator + View Mode Toggle (Dan / Moj raspored / Mesec) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-0.5">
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

            <div className="text-xs sm:text-sm font-semibold text-zinc-200 truncate">
              {renderDateTitle()}
            </div>
          </div>

          {/* View toggle (Dan / Moj raspored / Mesec) */}
          <div className="flex items-center gap-1 self-start sm:self-auto overflow-x-auto w-full sm:w-auto pb-0.5 sm:pb-0">
            <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-1 flex items-center gap-1 w-full sm:w-auto justify-between sm:justify-start">
              <button
                type="button"
                onClick={() => onViewModeChange('day')}
                className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex-1 sm:flex-initial ${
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
                onClick={() => onViewModeChange('personal')}
                className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex-1 sm:flex-initial ${
                  viewMode === 'personal'
                    ? 'bg-rose-950/80 border border-rose-500/40 text-rose-200 shadow-sm'
                    : 'text-zinc-400 hover:text-rose-300'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                Lični planer
              </button>

              <button
                type="button"
                onClick={() => {
                  onViewModeChange('month');
                  onDateChange(formatDateToISO(new Date()));
                }}
                className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex-1 sm:flex-initial ${
                  viewMode === 'month'
                    ? 'bg-zinc-800 text-white shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <CalendarDays className="w-3.5 h-3.5" />
                Posao
              </button>
            </div>
          </div>
        </div>

        {/* 12-Month Quick Jump Horizontal Scroll Bar (Shown in Month View) */}
        {viewMode === 'month' && (
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-1 border-t border-zinc-900 text-xs">
            <span className="text-[10px] uppercase font-bold text-zinc-400 flex-shrink-0 mr-1">
              Skok na mesec:
            </span>
            {quickMonths.map((qm) => {
              const isSelected = qm.date.slice(0, 7) === currentDate.slice(0, 7);
              return (
                <button
                  key={qm.date}
                  ref={isSelected ? activeMonthButtonRef : null}
                  type="button"
                  onClick={() => onDateChange(qm.date)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex-shrink-0 transition-colors border ${
                    isSelected
                      ? 'bg-zinc-200 text-zinc-950 border-white shadow-sm'
                      : 'bg-zinc-900/60 text-zinc-400 border-zinc-800 hover:text-white hover:border-zinc-700'
                  }`}
                >
                  {qm.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Third line: Quick Filters (Artist + Service) - Shown only in business studio views (Dan and Posao) */}
        {viewMode !== 'personal' && (
          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-zinc-900">
            {/* Artist filters */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onArtistFilterChange('all')}
                className={`px-2.5 sm:px-3 py-1 rounded-xl text-xs font-semibold transition-all border ${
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
                className={`px-2.5 sm:px-3 py-1 rounded-xl text-xs font-semibold transition-all border flex items-center gap-1.5 ${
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
                className={`px-2.5 sm:px-3 py-1 rounded-xl text-xs font-semibold transition-all border flex items-center gap-1.5 ${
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

            {/* Service filters (Posao: samo poslovne usluge Tattoo & Pirsing) */}
            <div className="flex items-center gap-1 flex-wrap">
              <button
                type="button"
                onClick={() => onServiceFilterChange('all')}
                className={`px-2 sm:px-2.5 py-1 rounded-xl text-[11px] font-medium transition-all border ${
                  serviceFilter === 'all'
                    ? 'bg-zinc-800 text-zinc-200 border-zinc-700'
                    : 'text-zinc-400 border-transparent hover:text-zinc-300'
                }`}
              >
                Sve
              </button>
              <button
                type="button"
                onClick={() => onServiceFilterChange('tattoo')}
                className={`px-2 sm:px-2.5 py-1 rounded-xl text-[11px] font-medium transition-all border flex items-center gap-1 ${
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
                className={`px-2 sm:px-2.5 py-1 rounded-xl text-[11px] font-medium transition-all border flex items-center gap-1 ${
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
        )}
      </div>
    </header>
  );
};
