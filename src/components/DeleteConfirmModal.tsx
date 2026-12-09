'use client';

import React from 'react';
import { Trash2 } from 'lucide-react';

interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  clientName?: string;
  isPersonal?: boolean;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  clientName,
  isPersonal = false,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
      <div className="w-full max-w-sm bg-zinc-950 border border-zinc-800 rounded-3xl p-6 shadow-2xl text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-rose-950/60 border border-rose-500/40 text-rose-400 mx-auto flex items-center justify-center">
          <Trash2 className="w-6 h-6" />
        </div>

        <div>
          <h3 className="text-base font-bold text-white">
            {isPersonal ? 'Brisanje obaveze' : 'Brisanje termina'}
          </h3>
          <p className="text-xs text-zinc-400 mt-1">
            {isPersonal ? (
              <>
                Da li sigurno želiš da ukloniš obavezu{' '}
                <span className="text-purple-300 font-semibold">{clientName || 'odabranu'}</span>?
              </>
            ) : (
              <>
                Da li sigurno želiš da obrišeš termin za klijenta{' '}
                <span className="text-white font-semibold">{clientName || 'odabranog'}</span>?
              </>
            )}
          </p>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-900 text-xs font-semibold transition-colors"
          >
            Otkaži
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-950 transition-colors"
          >
            {isPersonal ? 'Obriši obavezu' : 'Obriši termin'}
          </button>
        </div>
      </div>
    </div>
  );
};
