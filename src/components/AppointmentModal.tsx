'use client';

import React, { useState, useEffect } from 'react';
import {
  Appointment,
  Artist,
  ServiceType,
  DURATION_PRESETS,
  ARTISTS,
} from '@/types/schedule';
import { X, Sparkles, Clock, Calendar as CalendarIcon, User, AlignLeft } from 'lucide-react';
import { calculateEndTime, formatDurationLabel } from '@/lib/dateUtils';

interface AppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (appointment: Omit<Appointment, 'id' | 'createdAt'> & { id?: string }) => void;
  initialAppointment?: Appointment | null;
  defaultDate: string;
  fixedArtist?: Artist | null;
}

export const AppointmentModal: React.FC<AppointmentModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialAppointment,
  defaultDate,
  fixedArtist,
}) => {
  const [artist, setArtist] = useState<Artist>('bojan');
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
      const selectedArtist = fixedArtist || 'bojan';
      setArtist(selectedArtist);
      setService('tattoo');
      setDate(defaultDate || '');
      setStartTime('12:00');
      setDuration(120);
      setIsCustomDuration(false);
      setCustomMinutesInput('');
      setClientName('');
      setDescription('');
    }
    setError('');
  }, [initialAppointment, defaultDate, fixedArtist, isOpen]);

  if (!isOpen) return null;

  const handleSelectPreset = (value: number) => {
    setIsCustomDuration(false);
    setDuration(value);
    setCustomMinutesInput('');
  };

  const handleCustomDurationChange = (val: string) => {
    setCustomMinutesInput(val);
    const parsed = parseInt(val, 10);
    if (!isNaN(parsed) && parsed > 0) {
      setDuration(parsed);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim()) {
      setError('Unesi ime klijenta');
      return;
    }

    if (!duration || duration <= 0) {
      setError('Trajanje mora biti veće od 0 minuta');
      return;
    }

    onSave({
      id: initialAppointment?.id,
      artist,
      service,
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg bg-zinc-950 border border-zinc-800 rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-zinc-800/80 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-white tracking-wide">
                {initialAppointment ? 'Izmeni termin' : 'Novi termin'}
              </h3>
              {/* If opened directly for specific artist */}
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
              {fixedArtist
                ? `Dodavanje termina direktno za ${artistConfig.name}`
                : 'Izaberi ko radi i popuni detalje'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-5 overflow-y-auto">
          {error && (
            <div className="p-3 bg-rose-950/40 border border-rose-500/40 rounded-xl text-rose-300 text-xs font-medium">
              {error}
            </div>
          )}

          {/* 1. Ko radi? (Shown ONLY when not locked to a specific artist) */}
          {!fixedArtist && (
            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                Ko radi?
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setArtist('bojan')}
                  className={`py-3 px-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 border transition-all ${
                    artist === 'bojan'
                      ? 'bg-zinc-800 text-white border-zinc-500 shadow-lg shadow-zinc-950/80'
                      : 'bg-zinc-900/60 text-zinc-400 border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-300" />
                  Bojan
                </button>

                <button
                  type="button"
                  onClick={() => setArtist('dunja')}
                  className={`py-3 px-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 border transition-all ${
                    artist === 'dunja'
                      ? 'bg-rose-950/80 text-rose-200 border-rose-500 shadow-lg shadow-rose-950/40'
                      : 'bg-zinc-900/60 text-zinc-400 border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                  Dunja
                </button>
              </div>
            </div>
          )}

          {/* 2. Usluga (Tattoo / Piercing) */}
          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
              Usluga
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setService('tattoo')}
                className={`py-2.5 px-4 rounded-xl font-medium text-xs flex items-center justify-center gap-2 border transition-all ${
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
                className={`py-2.5 px-4 rounded-xl font-medium text-xs flex items-center justify-center gap-2 border transition-all ${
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

          {/* 3. Trajanje (Presets + Custom minutes) */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Trajanje termina
              </label>
              <span className="text-xs font-bold text-zinc-300 bg-zinc-900 px-2 py-0.5 rounded-md border border-zinc-800">
                Ukupno: {formatDurationLabel(duration)}
              </span>
            </div>

            {/* Presets grid */}
            <div className="grid grid-cols-4 gap-2 mb-2.5">
              {DURATION_PRESETS.map((preset) => {
                const isSelected = !isCustomDuration && duration === preset.value;
                return (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => handleSelectPreset(preset.value)}
                    className={`py-2 px-2 text-xs font-semibold rounded-xl border transition-all ${
                      isSelected
                        ? artist === 'dunja'
                          ? 'bg-rose-500 text-white border-rose-400 shadow-md shadow-rose-900/40'
                          : 'bg-zinc-200 text-zinc-950 border-white shadow-md'
                        : 'bg-zinc-900/70 text-zinc-300 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800/50'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}

              {/* Custom toggle button */}
              <button
                type="button"
                onClick={() => {
                  setIsCustomDuration(true);
                  if (!customMinutesInput) {
                    setCustomMinutesInput(String(duration));
                  }
                }}
                className={`py-2 px-2 text-xs font-semibold rounded-xl border transition-all ${
                  isCustomDuration
                    ? artist === 'dunja'
                      ? 'bg-rose-500 text-white border-rose-400 shadow-md shadow-rose-900/40'
                      : 'bg-zinc-200 text-zinc-950 border-white shadow-md'
                    : 'bg-zinc-900/70 text-zinc-300 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800/50'
                }`}
              >
                Ručni unos
              </button>
            </div>

            {/* Custom Input Field (shown if custom selected or toggle clicked) */}
            {isCustomDuration && (
              <div className="p-3 rounded-xl bg-zinc-900/70 border border-zinc-800 flex items-center gap-3 animate-in fade-in duration-150">
                <Clock className="w-4 h-4 text-zinc-400 flex-shrink-0" />
                <div className="flex-1 flex items-center gap-2">
                  <input
                    type="number"
                    min="5"
                    max="1440"
                    step="5"
                    placeholder="npr. 45 ili 90"
                    value={customMinutesInput}
                    onChange={(e) => handleCustomDurationChange(e.target.value)}
                    className="w-24 bg-zinc-950 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-sm text-white font-semibold text-center focus:outline-none focus:border-zinc-400"
                  />
                  <span className="text-xs text-zinc-400">minuta</span>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleCustomDurationChange('45')}
                    className="px-2 py-1 text-[11px] rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
                  >
                    45m
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCustomDurationChange('90')}
                    className="px-2 py-1 text-[11px] rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
                  >
                    90m
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCustomDurationChange('150')}
                    className="px-2 py-1 text-[11px] rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
                  >
                    2.5h
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 4. Datum i Vreme */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <CalendarIcon className="w-3.5 h-3.5 text-zinc-400" />
                Datum
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full bg-zinc-900/80 border border-zinc-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-zinc-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-zinc-400" />
                Početak ({calculatedEnd} kraj)
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
                className="w-full bg-zinc-900/80 border border-zinc-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-zinc-500 transition-colors"
              />
            </div>
          </div>

          {/* 5. Ime Klijenta */}
          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-zinc-400" />
              Ime klijenta
            </label>
            <input
              type="text"
              placeholder="npr. Marko Petrović"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              autoFocus
              className="w-full bg-zinc-900/80 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500 transition-colors"
            />
          </div>

          {/* 6. Šta se radi (Opis) */}
          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <AlignLeft className="w-3.5 h-3.5 text-zinc-400" />
              Šta se radi (opis)
            </label>
            <textarea
              placeholder="npr. Nastavak rukava, crno-bela lobanja ili Nos pirsing..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full bg-zinc-900/80 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500 transition-colors resize-none"
            />
          </div>

          {/* Footer Submit */}
          <div className="pt-2 flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-900 text-sm font-semibold transition-colors"
            >
              Otkaži
            </button>
            <button
              type="submit"
              className={`flex-1 py-3 rounded-xl text-sm font-bold shadow-lg transition-all ${
                artist === 'dunja'
                  ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-rose-900/40 hover:brightness-110'
                  : 'bg-zinc-100 text-zinc-950 hover:bg-white shadow-zinc-950/80'
              }`}
            >
              {initialAppointment ? 'Sačuvaj izmene' : 'Zakaži termin'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
