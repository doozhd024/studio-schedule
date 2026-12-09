'use client';

import React, { useState, useEffect } from 'react';
import { Appointment, ArtistFilter, ServiceFilter, ARTISTS } from '@/types/schedule';
import {
  getMonthGrid,
  formatDateToISO,
  formatSerbianMonthYear,
  formatSerbianDate,
  formatFullMonthShortYear,
  formatMonthRange,
  calculateEndTime,
  formatDurationLabel,
  addMonths,
  MonthGridDay,
} from '@/lib/dateUtils';
import { Plus, CalendarDays, X, Calendar, ChevronRight, Trash2 } from 'lucide-react';

interface MonthViewProps {
  currentDate: string;
  appointments: Appointment[];
  artistFilter: ArtistFilter;
  serviceFilter: ServiceFilter;
  onSelectDate: (date: string) => void;
  onEdit: (appointment: Appointment) => void;
  onDelete?: (id: string) => void;
  onQuickAddForDate: (date: string) => void;
}

export const MonthView: React.FC<MonthViewProps> = ({
  currentDate,
  appointments,
  artistFilter,
  serviceFilter,
  onSelectDate,
  onEdit,
  onDelete,
  onQuickAddForDate,
}) => {
  const [todayISO, setTodayISO] = useState<string>('');
  const [monthSpan, setMonthSpan] = useState<2 | 4 | 6>(2);
  const [selectedDayDate, setSelectedDayDate] = useState<string | null>(null);

  useEffect(() => {
    setTodayISO(formatDateToISO(new Date()));
  }, []);

  const baseDate = currentDate || todayISO;

  const monthsToRender: string[] = [];
  if (baseDate) {
    for (let i = 0; i < monthSpan; i++) {
      monthsToRender.push(addMonths(baseDate, i));
    }
  }

  const rangeTitle =
    monthsToRender.length > 0
      ? formatMonthRange(monthsToRender[0], monthsToRender[monthsToRender.length - 1])
      : '';

  const filteredAppointments = appointments
    .filter((app) => (artistFilter === 'all' ? true : app.artist === artistFilter))
    .filter((app) => (serviceFilter === 'all' ? true : app.service === serviceFilter));

  const dayHeaders = ['Pon', 'Uto', 'Sre', 'Čet', 'Pet', 'Sub', 'Ned'];

  // Appointments for the day sheet if a day is clicked
  const selectedDayAppointments = selectedDayDate
    ? filteredAppointments
        .filter((a) => a.date === selectedDayDate)
        .sort((a, b) => a.startTime.localeCompare(b.startTime))
    : [];

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 space-y-4 sm:space-y-5">
      {/* Top Banner: Range title + Clean 2 / 4 / 6 Months Pill Selector */}
      <div className="p-2.5 sm:p-3.5 rounded-2xl bg-zinc-950/80 border border-zinc-800/80 flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5 min-w-0 flex-1">
          <CalendarDays className="w-4 h-4 text-zinc-400 flex-shrink-0" />
          <span className="font-extrabold text-[11px] sm:text-sm text-white whitespace-nowrap overflow-hidden text-ellipsis">
            {rangeTitle}
          </span>
        </div>

        {/* 2 / 4 / 6 Toggle Buttons - Compact on phone */}
        <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-xl p-0.5 flex-shrink-0">
          <button
            type="button"
            onClick={() => setMonthSpan(2)}
            className={`px-2 py-1 text-[11px] sm:text-xs font-bold rounded-lg transition-colors ${
              monthSpan === 2
                ? 'bg-zinc-800 text-white shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            2 mes
          </button>
          <button
            type="button"
            onClick={() => setMonthSpan(4)}
            className={`px-2 py-1 text-[11px] sm:text-xs font-bold rounded-lg transition-colors ${
              monthSpan === 4
                ? 'bg-zinc-800 text-white shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            4 mes
          </button>
          <button
            type="button"
            onClick={() => setMonthSpan(6)}
            className={`px-2 py-1 text-[11px] sm:text-xs font-bold rounded-lg transition-colors ${
              monthSpan === 6
                ? 'bg-zinc-800 text-white shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            6 mes
          </button>
        </div>
      </div>

      {/* Render 2, 4 or 6 Months: Stacked on mobile, 2-column grid on larger screens */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {monthsToRender.map((mDate) => {
          const gridDays = getMonthGrid(mDate);
          const monthPrefix = mDate.slice(0, 7);
          const monthApps = filteredAppointments.filter((a) => a.date.startsWith(monthPrefix));
          const bojanCount = monthApps.filter((a) => a.artist === 'bojan').length;
          const dunjaCount = monthApps.filter((a) => a.artist === 'dunja').length;
          const personalCount = monthApps.filter((a) => a.service === 'personal').length;

          return (
            <div
              key={monthPrefix}
              className="rounded-3xl bg-zinc-950/70 border border-zinc-800/80 p-2.5 sm:p-4 overflow-hidden shadow-xl flex flex-col justify-between"
            >
              {/* Header for this individual month */}
              <div className="flex items-center justify-between px-1 py-1.5 mb-2 border-b border-zinc-900">
                <span className="font-extrabold text-sm sm:text-base text-zinc-100 tracking-tight">
                  {formatFullMonthShortYear(mDate)}
                </span>
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-400">
                  <span className="px-2 py-0.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300">
                    {monthApps.length} termina
                  </span>
                  {bojanCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-lg bg-zinc-900 text-zinc-300">B: {bojanCount}</span>
                  )}
                  {dunjaCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-lg bg-rose-950/60 text-rose-300">D: {dunjaCount}</span>
                  )}
                </div>
              </div>

              {/* Day name headers */}
              <div className="grid grid-cols-7 gap-1 sm:gap-1.5 mb-1.5 text-center">
                {dayHeaders.map((dh) => (
                  <div
                    key={dh}
                    className="py-1 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-zinc-400"
                  >
                    {dh}
                  </div>
                ))}
              </div>

              {/* 42 cells grid */}
              <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
                {gridDays.map((gridDay: MonthGridDay) => {
                  const isToday = gridDay.date === todayISO;
                  const isSheetOpenForDay = selectedDayDate === gridDay.date;
                  const dayApps = filteredAppointments
                    .filter((a) => a.date === gridDay.date)
                    .sort((a, b) => a.startTime.localeCompare(b.startTime));

                  return (
                    <div
                      key={gridDay.date}
                      onClick={() => setSelectedDayDate(gridDay.date)}
                      className={`group min-h-[85px] sm:min-h-[110px] rounded-xl sm:rounded-2xl p-1.5 sm:p-2 border transition-all flex flex-col justify-between cursor-pointer ${
                        isSheetOpenForDay
                          ? 'ring-2 ring-purple-500 border-purple-500 bg-zinc-900 shadow-xl'
                          : isToday
                          ? 'border-amber-500/50 bg-amber-950/20'
                          : gridDay.isCurrentMonth
                          ? 'border-zinc-800/80 bg-zinc-900/40 hover:bg-zinc-900/70 hover:border-zinc-700'
                          : 'border-zinc-900/50 bg-zinc-950/20 opacity-35 hover:opacity-70'
                      }`}
                    >
                      {/* Date header inside cell */}
                      <div className="flex items-center justify-between mb-1 pointer-events-none">
                        <div className="flex items-center gap-1">
                          <span
                            className={`text-[11px] sm:text-xs font-bold w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center rounded-lg transition-colors ${
                              isToday
                                ? 'bg-amber-400 text-zinc-950 font-black'
                                : isSheetOpenForDay
                                ? 'bg-purple-600 text-white font-black'
                                : gridDay.isCurrentMonth
                                ? 'text-zinc-300 group-hover:text-white'
                                : 'text-zinc-600'
                            }`}
                          >
                            {gridDay.dayNumber}
                          </span>
                          {dayApps.length > 0 && (
                            <span className="text-[9px] sm:text-[10px] text-zinc-500 font-mono">
                              ({dayApps.length})
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Day appointments preview — pure click-through to open day details */}
                      <div className="space-y-1 flex-1 overflow-hidden pointer-events-none">
                        {dayApps.slice(0, 2).map((app) => {
                          const isDunja = app.artist === 'dunja';
                          const isPersonal = app.service === 'personal';
                          const artistConfig = ARTISTS[app.artist];

                          return (
                            <div
                              key={app.id}
                              className={`px-1 py-0.5 rounded-md sm:rounded-lg text-[9px] sm:text-[11px] truncate flex items-center gap-1 font-medium border ${
                                isPersonal
                                  ? 'bg-purple-950/70 border-purple-500/50 text-purple-200'
                                  : isDunja
                                  ? 'bg-rose-950/60 border-rose-500/40 text-rose-200'
                                  : 'bg-zinc-800/90 border-zinc-700/60 text-zinc-200'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                                  isPersonal ? 'bg-purple-400' : artistConfig.dotColor
                                }`}
                              />
                              <span className="font-semibold text-[8px] sm:text-[10px]">{app.startTime}</span>
                              <span className="truncate">
                                {app.clientName}
                              </span>
                            </div>
                          );
                        })}

                        {dayApps.length > 2 && (
                          <div className="text-[9px] sm:text-[10px] text-zinc-500 font-semibold px-0.5">
                            +{dayApps.length - 2} još
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Pop-up Dialog for Day Details when clicking any calendar cell - starts from top, cleanly centered */}
      {selectedDayDate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150"
          onClick={() => setSelectedDayDate(null)}
        >
          <div
            className="w-full max-w-lg bg-zinc-950 border border-zinc-800 rounded-3xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sheet Header */}
            <div className="p-4 sm:p-5 border-b border-zinc-800/80 flex items-center justify-between">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white tracking-wide">
                  {formatSerbianDate(selectedDayDate)}
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  {selectedDayAppointments.length === 0
                    ? 'Nema zakazanih termina za ovaj dan'
                    : `${selectedDayAppointments.length} zakazanih obaveza`}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const d = selectedDayDate;
                    setSelectedDayDate(null);
                    onQuickAddForDate(d);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gradient-to-r from-zinc-100 to-zinc-200 hover:from-white text-zinc-950 font-bold text-xs shadow-md transition-all active:scale-95"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Dodaj termin</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedDayDate(null)}
                  className="p-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Sheet Appointments List - starts cleanly from top */}
            <div className="p-4 sm:p-5 space-y-2.5 overflow-y-auto max-h-[60vh]">
              {selectedDayAppointments.length === 0 ? (
                <div className="py-8 text-center text-zinc-500 text-xs sm:text-sm space-y-3">
                  <Calendar className="w-8 h-8 mx-auto text-zinc-700" />
                  <p>Dan je potpuno slobodan.</p>
                  <button
                    type="button"
                    onClick={() => {
                      const d = selectedDayDate;
                      setSelectedDayDate(null);
                      onQuickAddForDate(d);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 text-xs font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Zakaži nešto za ovaj dan</span>
                  </button>
                </div>
              ) : (
                selectedDayAppointments.map((app) => {
                  const isDunja = app.artist === 'dunja';
                  const isPersonal = app.service === 'personal';
                  const artistConfig = ARTISTS[app.artist];
                  const endTime = calculateEndTime(app.startTime, app.durationMinutes);

                  return (
                    <div
                      key={app.id}
                      onClick={() => {
                        setSelectedDayDate(null);
                        onEdit(app);
                      }}
                      className={`p-3 rounded-2xl border cursor-pointer transition-all active:scale-[0.99] flex items-center justify-between gap-3 ${
                        isPersonal
                          ? 'bg-purple-950/40 border-purple-500/40 hover:border-purple-400/70'
                          : isDunja
                          ? 'bg-rose-950/30 border-rose-500/30 hover:border-rose-400/60'
                          : 'bg-zinc-900/70 border-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {/* Time pill */}
                        <div className="flex-shrink-0 text-center px-2.5 py-1.5 rounded-xl bg-zinc-950/80 border border-zinc-800/80">
                          <span className="text-xs font-black text-white block">{app.startTime}</span>
                          <span className="text-[10px] text-zinc-400 block">{endTime}</span>
                        </div>

                        {/* Title and tags */}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`text-sm font-bold truncate ${
                                isPersonal ? 'text-purple-200' : 'text-zinc-100'
                              }`}
                            >
                              {app.clientName}
                            </span>

                            {/* Artist badge */}
                            <span
                              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${artistConfig.badgeClass}`}
                            >
                              {artistConfig.name}
                            </span>

                            {/* Service badge */}
                            <span
                              className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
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
                            <p className="text-xs text-zinc-400 truncate mt-1">
                              {app.description}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <span className="text-[11px] font-semibold text-zinc-400 px-2 py-1 rounded-lg bg-zinc-900 border border-zinc-800">
                          {formatDurationLabel(app.durationMinutes)}
                        </span>
                        {onDelete && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedDayDate(null);
                              onDelete(app.id);
                            }}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-950/40 active:scale-95 transition-colors"
                            title="Obriši"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <ChevronRight className="w-4 h-4 text-zinc-500" />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
