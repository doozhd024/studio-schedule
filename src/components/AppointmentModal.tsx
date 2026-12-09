'use client';

import React, { useState, useEffect } from 'react';
import {
  Appointment,
  Artist,
  ServiceType,
  DURATION_PRESETS,
  PERSONAL_SUGGESTIONS,
  ARTISTS,
} from '@/types/schedule';
import { X, Sparkles, Clock, Calendar as CalendarIcon, User, AlignLeft, AlertCircle, Trash2 } from 'lucide-react';
import {
  calculateEndTime,
  formatDurationLabel,
  checkAppointmentConflict,
  ConflictCheckResult,
} from '@/lib/dateUtils';

interface AppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (appointment: Omit<Appointment, 'id' | 'createdAt'> & { id?: string }) => void;
  onDelete?: (id: string) => void;
  initialAppointment?: Appointment | null;
  defaultDate: string;
  fixedArtist?: Artist | null;
  defaultService?: ServiceType;
  appointments: Appointment[];
}

export const AppointmentModal: React.FC<AppointmentModalProps> = ({
  isOpen,
  onClose,
  onSave,
  onDelete,
  initialAppointment,
  defaultDate,
  fixedArtist,
  defaultService,
  appointments = [],
}) => {
  const [entryType, setEntryType] = useState<'client' | 'personal'>('client');
  const [artist, setArtist] = useState<Artist>('dunja');
  const [service, setService] = useState<ServiceType>('tattoo');
  const [date, setDate] = useState<string>(defaultDate);
  const [startTime, setStartTime] = useState<string>('12:00');
  const [duration, setDuration] = useState<number>(120);
  const [customMinutesInput, setCustomMinutesInput] = useState<string>('');
  const [isCustomDuration, setIsCustomDuration] = useState<boolean>(false);
  const [clientName, setClientName] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (initialAppointment) {
      const isPersonal = initialAppointment.service === 'personal';
      setEntryType(isPersonal ? 'personal' : 'client');
      setArtist(initialAppointment.artist);
      setService(initialAppointment.service);
      setDate(initialAppointment.date);
      setStartTime(initialAppointment.startTime);
      setDuration(initialAppointment.durationMinutes);
      const isPreset = DURATION_PRESETS.some((p) => p.value === initialAppointment.durationMinutes);
      if (!isPreset) {
        setIsCustomDuration(true);
        setCustomMinutesInput(String(initialAppointment.durationMinutes));
      } else {
        setIsCustomDuration(false);
        setCustomMinutesInput('');
      }
      setClientName(initialAppointment.clientName);
      setDescription(initialAppointment.description);
    } else {
      const selectedArtist = fixedArtist || 'dunja';
      const initialType = defaultService === 'personal' ? 'personal' : 'client';
      setEntryType(initialType);
      setArtist(selectedArtist);
      setService(initialType === 'personal' ? 'personal' : 'tattoo');
      setDate(defaultDate || '');
      setStartTime('12:00');
      setDuration(120);
      setIsCustomDuration(false);
      setCustomMinutesInput('');
      setClientName('');
      setDescription('');
    }
    setError('');
  }, [initialAppointment, defaultDate, fixedArtist, defaultService, isOpen]);

  if (!isOpen) return null;

  const handleSelectEntryType = (type: 'client' | 'personal') => {
    setEntryType(type);
    if (type === 'personal') {
      setService('personal');
    } else {
      setService('tattoo');
    }
    setError('');
  };

  const handleSelectPreset = (value: number) => {
    setIsCustomDuration(false);
    setDuration(value);
    setCustomMinutesInput('');
    setError('');
  };

  const handleCustomDurationChange = (val: string) => {
    setCustomMinutesInput(val);
    const parsed = parseInt(val, 10);
    if (!isNaN(parsed) && parsed > 0) {
      setDuration(parsed);
    }
    setError('');
  };

  // Live conflict detection
  const conflictResult: ConflictCheckResult = checkAppointmentConflict(appointments, {
    id: initialAppointment?.id,
    artist,
    date,
    startTime,
    durationMinutes: duration,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim()) {
      setError(entryType === 'personal' ? 'Unesi naziv obaveze' : 'Unesi ime klijenta');
      return;
    }

    if (!duration || duration <= 0) {
      setError('Trajanje mora biti veće od 0 minuta');
      return;
    }

    // Provera preklapanja satnice
    if (conflictResult.hasConflict && conflictResult.conflictingAppointment) {
      const c = conflictResult.conflictingAppointment;
      const targetArtistName = ARTISTS[artist].name;
      setError(
        `Termin se preklapa: ${targetArtistName} već ima "${c.clientName}" od ${c.startTime} do ${c.endTime}. Izaberi drugo vreme ili trajanje.`
      );
      return;
    }

    onSave({
      id: initialAppointment?.id,
      artist,
      service: entryType === 'personal' ? 'personal' : service,
      date,
      startTime,
      durationMinutes: duration,
      clientName: clientName.trim(),
      description: description.trim(),
    });
    onClose();
  };

  const calculatedEnd = calculateEndTime(startTime, duration);
  const artistConfig = ARTISTS[artist];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg bg-zinc-950 border border-zinc-800 rounded-3xl shadow-2xl overflow-hidden max-h-[94vh] flex flex-col">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-zinc-800/80 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-bold text-white tracking-wide">
                {initialAppointment ? 'Izmeni termin' : 'Novi unos'}
              </h3>
              {fixedArtist && (
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${artistConfig.badgeClass}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${artistConfig.dotColor}`} />
                  {artistConfig.name}
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              {entryType === 'personal'
                ? 'Privatna obaveza u rasporedu'
                : 'Klijentski termin za tetovažu ili pirsing'}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {initialAppointment && onDelete && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onDelete(initialAppointment.id);
                }}
                className="p-2 rounded-xl text-zinc-400 hover:text-rose-400 hover:bg-rose-950/40 transition-colors"
                title={initialAppointment.service === 'personal' ? 'Obriši obavezu' : 'Obriši termin'}
              >
                <Trash2 className="w-5 h-5" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-4 sm:space-y-5 overflow-y-auto">
          {/* Conflict warning banner if overlapping */}
          {conflictResult.hasConflict && conflictResult.conflictingAppointment && (
            <div className="p-3 bg-rose-950/60 border border-rose-500/60 rounded-2xl text-rose-200 text-xs font-semibold flex items-start gap-2.5 animate-in fade-in duration-150">
              <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-white block">Preklapanje termina!</span>
                <span>
                  {ARTISTS[artist].name} već ima zakazano &quot;{conflictResult.conflictingAppointment.clientName}&quot; u periodu{' '}
                  <span className="font-mono text-white underline">
                    {conflictResult.conflictingAppointment.startTime} - {conflictResult.conflictingAppointment.endTime}
                  </span>
                  .
                </span>
              </div>
            </div>
          )}

          {error && !conflictResult.hasConflict && (
            <div className="p-3 bg-rose-950/40 border border-rose-500/40 rounded-xl text-rose-300 text-xs font-medium">
              {error}
            </div>
          )}

          {/* Type Toggle: Klijent vs Moje vreme */}
          <div className="grid grid-cols-2 gap-2 bg-zinc-900/80 p-1 rounded-2xl border border-zinc-800">
            <button
              type="button"
              onClick={() => handleSelectEntryType('client')}
              className={`py-2 px-3 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all ${
                entryType === 'client'
                  ? 'bg-zinc-800 text-white shadow-md'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Klijentski termin
            </button>
            <button
              type="button"
              onClick={() => handleSelectEntryType('personal')}
              className={`py-2 px-3 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all ${
                entryType === 'personal'
                  ? 'bg-purple-950/90 text-purple-200 border border-purple-500/50 shadow-md shadow-purple-950/40'
                  : 'text-zinc-400 hover:text-purple-300'
              }`}
            >
              Moje vreme
            </button>
          </div>

          {/* 1. Ko radi / Za koga? */}
          {!fixedArtist && (
            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                {entryType === 'personal' ? 'Za koga je obaveza?' : 'Ko radi?'}
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setArtist('dunja')}
                  className={`py-2.5 px-3 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 border transition-all ${
                    artist === 'dunja'
                      ? 'bg-rose-950/80 text-rose-200 border-rose-500 shadow-lg shadow-rose-950/40'
                      : 'bg-zinc-900/60 text-zinc-400 border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                  Dunja
                </button>

                <button
                  type="button"
                  onClick={() => setArtist('bojan')}
                  className={`py-2.5 px-3 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 border transition-all ${
                    artist === 'bojan'
                      ? 'bg-zinc-800 text-white border-zinc-500 shadow-lg shadow-zinc-950/80'
                      : 'bg-zinc-900/60 text-zinc-400 border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-300" />
                  Bojan
                </button>
              </div>
            </div>
          )}

          {/* 2. Usluga (samo za klijentske termine) */}
          {entryType === 'client' && (
            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                Usluga
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setService('tattoo')}
                  className={`py-2.5 px-3 rounded-xl font-medium text-xs flex items-center justify-center gap-2 border transition-all ${
                    service === 'tattoo'
                      ? 'bg-zinc-800 text-amber-300 border-amber-400/40'
                      : 'bg-zinc-900/50 text-zinc-400 border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  Tattoo
                </button>

                <button
                  type="button"
                  onClick={() => setService('piercing')}
                  className={`py-2.5 px-3 rounded-xl font-medium text-xs flex items-center justify-center gap-2 border transition-all ${
                    service === 'piercing'
                      ? 'bg-rose-950/60 text-pink-300 border-pink-400/40'
                      : 'bg-zinc-900/50 text-zinc-400 border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                  Pirsing
                </button>
              </div>
            </div>
          )}

          {/* 3. Naziv / Ime klijenta + Opcione brze oznake */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-zinc-400" />
                {entryType === 'personal' ? 'Naziv obaveze' : 'Ime klijenta'}
              </label>
            </div>

            <input
              type="text"
              placeholder={entryType === 'personal' ? 'Upiši obavezu (npr. Trening, Kanter, Nokti, Doktor...)' : 'npr. Marko Petrović'}
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="w-full bg-zinc-900/80 border border-zinc-800 rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500 transition-colors"
            />

            {entryType === 'personal' && (
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                <span className="text-[11px] text-zinc-400 font-medium">Predlozi:</span>
                {PERSONAL_SUGGESTIONS.map((sug) => (
                  <button
                    key={sug}
                    type="button"
                    onClick={() => setClientName(sug)}
                    className="px-2 py-0.5 rounded-lg text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 transition-colors"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 4. Trajanje (Presets + Custom minutes) */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Trajanje
              </label>
              <span className="text-xs font-bold text-zinc-300 bg-zinc-900 px-2 py-0.5 rounded-md border border-zinc-800">
                Ukupno: {formatDurationLabel(duration)}
              </span>
            </div>

            <div className="grid grid-cols-4 gap-1.5 sm:gap-2 mb-2">
              {DURATION_PRESETS.map((preset) => {
                const isSelected = !isCustomDuration && duration === preset.value;
                return (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => handleSelectPreset(preset.value)}
                    className={`py-1.5 sm:py-2 px-1 text-xs font-semibold rounded-xl border transition-all ${
                      isSelected
                        ? entryType === 'personal'
                          ? 'bg-purple-600 text-white border-purple-400 shadow-md'
                          : artist === 'dunja'
                          ? 'bg-rose-500 text-white border-rose-400 shadow-md shadow-rose-900/40'
                          : 'bg-zinc-200 text-zinc-950 border-white shadow-md'
                        : 'bg-zinc-900/70 text-zinc-300 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800/50'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  setIsCustomDuration(true);
                  if (!customMinutesInput) {
                    setCustomMinutesInput(String(duration));
                  }
                }}
                className={`py-1.5 sm:py-2 px-1 text-xs font-semibold rounded-xl border transition-all ${
                  isCustomDuration
                    ? 'bg-zinc-200 text-zinc-950 border-white shadow-md'
                    : 'bg-zinc-900/70 text-zinc-300 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800/50'
                }`}
              >
                Ručno
              </button>
            </div>

            {isCustomDuration && (
              <div className="p-2.5 rounded-xl bg-zinc-900/70 border border-zinc-800 flex items-center gap-2.5 animate-in fade-in duration-150">
                <Clock className="w-4 h-4 text-zinc-400 flex-shrink-0" />
                <div className="flex-1 flex items-center gap-2">
                  <input
                    type="number"
                    min="5"
                    max="1440"
                    step="5"
                    placeholder="minuta"
                    value={customMinutesInput}
                    onChange={(e) => handleCustomDurationChange(e.target.value)}
                    className="w-20 bg-zinc-950 border border-zinc-700 rounded-lg px-2 py-1 text-xs sm:text-sm text-white font-semibold text-center focus:outline-none focus:border-zinc-400"
                  />
                  <span className="text-xs text-zinc-400">min</span>
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => handleCustomDurationChange('45')}
                    className="px-2 py-1 text-[11px] rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
                  >
                    45m
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCustomDurationChange('60')}
                    className="px-2 py-1 text-[11px] rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
                  >
                    1h
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCustomDurationChange('180')}
                    className="px-2 py-1 text-[11px] rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
                  >
                    3h
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 5. Datum i Vreme */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <CalendarIcon className="w-3.5 h-3.5 text-zinc-400" />
                Datum
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full bg-zinc-900/80 border border-zinc-800 rounded-xl px-2.5 sm:px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-zinc-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-zinc-400" />
                Početak ({calculatedEnd})
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
                className="w-full bg-zinc-900/80 border border-zinc-800 rounded-xl px-2.5 sm:px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-zinc-500 transition-colors"
              />
            </div>
          </div>

          {/* 6. Opis / Napomena */}
          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <AlignLeft className="w-3.5 h-3.5 text-zinc-400" />
              {entryType === 'personal' ? 'Opis / Detalji (opciono)' : 'Šta se radi (opis)'}
            </label>
            <textarea
              placeholder={entryType === 'personal' ? 'Dodatna napomena...' : 'npr. Nastavak rukava, crno-bela lobanja...'}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full bg-zinc-900/80 border border-zinc-800 rounded-xl px-3 sm:px-4 py-2 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500 transition-colors resize-none"
            />
          </div>

          {/* Footer Submit */}
          <div className="pt-2 flex items-center gap-2 sm:gap-3">
            {initialAppointment && onDelete && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onDelete(initialAppointment.id);
                }}
                className="py-2.5 sm:py-3 px-3 sm:px-4 rounded-xl border border-rose-500/30 text-rose-400 hover:text-rose-200 hover:bg-rose-950/40 text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-1.5"
                title="Obriši"
              >
                <Trash2 className="w-4 h-4" />
                <span className="hidden sm:inline">Obriši</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 sm:py-3 rounded-xl border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-900 text-xs sm:text-sm font-semibold transition-colors"
            >
              Otkaži
            </button>
            <button
              type="submit"
              disabled={conflictResult.hasConflict}
              className={`flex-1 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-bold shadow-lg transition-all ${
                conflictResult.hasConflict
                  ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700'
                  : entryType === 'personal'
                  ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-purple-950/60'
                  : artist === 'dunja'
                  ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-rose-900/40 hover:brightness-110'
                  : 'bg-zinc-100 text-zinc-950 hover:bg-white shadow-zinc-950/80'
              }`}
            >
              {conflictResult.hasConflict
                ? 'Vreme je zauzeto'
                : initialAppointment
                ? 'Sačuvaj izmene'
                : entryType === 'personal'
                ? 'Sačuvaj obavezu'
                : 'Zakaži termin'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
