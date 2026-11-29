'use client';

import React from 'react';
import { Appointment, ARTISTS } from '@/types/schedule';
import { calculateEndTime, formatDurationLabel } from '@/lib/dateUtils';
import { Sparkles, Trash2, Edit3, Clock, HeartHandshake } from 'lucide-react';

interface AppointmentCardProps {
  appointment: Appointment;
  onEdit: (appointment: Appointment) => void;
  onDelete: (id: string) => void;
}

export const AppointmentCard: React.FC<AppointmentCardProps> = ({
  appointment,
  onEdit,
  onDelete,
}) => {
  const isDunja = appointment.artist === 'dunja';
  const isPersonal = appointment.service === 'personal';
  const artistConfig = ARTISTS[appointment.artist];
  const endTime = calculateEndTime(appointment.startTime, appointment.durationMinutes);
  const isTattoo = appointment.service === 'tattoo';

  return (
    <div
      onClick={() => onEdit(appointment)}
      className={`group relative rounded-2xl p-4 transition-all duration-200 cursor-pointer border ${
        isPersonal
          ? 'bg-gradient-to-br from-purple-950/70 via-zinc-900/90 to-zinc-950/90 border-purple-500/40 hover:border-purple-400/80 shadow-[0_4px_20px_rgba(168,85,247,0.12)] hover:shadow-[0_4px_25px_rgba(168,85,247,0.22)]'
          : isDunja
          ? 'bg-gradient-to-br from-zinc-950/90 via-zinc-900/90 to-rose-950/25 border-rose-500/30 hover:border-rose-400/60 shadow-[0_4px_20px_rgba(244,63,94,0.08)] hover:shadow-[0_4px_25px_rgba(244,63,94,0.18)]'
          : 'bg-gradient-to-br from-zinc-900/90 via-zinc-900/80 to-zinc-950/90 border-zinc-700/60 hover:border-zinc-500/80 shadow-[0_4px_20px_rgba(0,0,0,0.4)] hover:shadow-[0_4px_25px_rgba(113,113,122,0.15)]'
      }`}
    >
      {/* Top row: Artist Badge + Time badge + Service Pill */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          {/* Artist Chip */}
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide border ${
              isPersonal
                ? 'bg-purple-950/80 text-purple-200 border-purple-500/50'
                : artistConfig.badgeClass
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isPersonal ? 'bg-purple-400' : artistConfig.dotColor
              }`}
            />
            {artistConfig.name}
          </span>

          {/* Service badge */}
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md ${
              isPersonal
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                : isTattoo
                ? 'bg-zinc-800/80 text-zinc-300 border border-zinc-700/50'
                : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
            }`}
          >
            {isPersonal ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                Lično
              </>
            ) : isTattoo ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                Tattoo
              </>
            ) : (
              <>
                <Sparkles className="w-3 h-3 text-pink-400" />
                Pirsing
              </>
            )}
          </span>
        </div>

        {/* Time duration pill */}
        <div className="flex items-center gap-1 text-xs font-medium text-zinc-400 bg-zinc-950/60 px-2 py-1 rounded-lg border border-zinc-800">
          <Clock className="w-3 h-3 text-zinc-400" />
          <span>
            {appointment.startTime} - {endTime}
          </span>
          <span className="text-[11px] text-zinc-400 font-semibold ml-1">
            ({formatDurationLabel(appointment.durationMinutes)})
          </span>
        </div>
      </div>

      {/* Main Content: Title / Client Name */}
      <div className="mb-1.5">
        <h4 className="text-base font-semibold text-zinc-100 group-hover:text-white transition-colors flex items-center justify-between">
          <span>{appointment.clientName}</span>
        </h4>
      </div>

      {/* Description / What is being done */}
      <p className="text-sm text-zinc-400 line-clamp-2 leading-relaxed">
        {appointment.description || (isPersonal ? 'Privatna obaveza' : 'Nema dodatnog opisa')}
      </p>

      {/* Action buttons on hover / touch */}
      <div className="mt-3 pt-3 border-t border-zinc-800/60 flex items-center justify-between text-xs text-zinc-400">
        <span className="text-[11px] text-zinc-400">Klikni za izmenu</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(appointment);
            }}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/80 transition-colors"
            title="Izmeni"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(appointment.id);
            }}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-950/40 transition-colors"
            title="Obriši"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
