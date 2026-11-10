'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Appointment,
  Artist,
  ArtistFilter,
  ServiceFilter,
  ViewMode,
} from '@/types/schedule';
import {
  supabase,
  fetchAppointments,
  saveAppointmentToDb,
  deleteAppointmentFromDb,
} from '@/lib/supabase';
import {
  loadAppointments as loadLocalAppointments,
  saveAppointments as saveLocalAppointments,
} from '@/lib/storage';
import { formatDateToISO } from '@/lib/dateUtils';
import { Header } from '@/components/Header';
import { DayView } from '@/components/DayView';
import { WeekView } from '@/components/WeekView';
import { MonthView } from '@/components/MonthView';
import { AppointmentModal } from '@/components/AppointmentModal';
import { DeleteConfirmModal } from '@/components/DeleteConfirmModal';

export default function Home() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'live' | 'offline'>('live');

  // Filters & Navigation State
  const [currentDate, setCurrentDate] = useState<string>('');
  const [viewMode, setViewMode] = useState<ViewMode>('day');
  const [artistFilter, setArtistFilter] = useState<ArtistFilter>('all');
  const [serviceFilter, setServiceFilter] = useState<ServiceFilter>('all');

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [modalDefaultDate, setModalDefaultDate] = useState<string>('');
  const [modalFixedArtist, setModalFixedArtist] = useState<Artist | null>(null);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [appointmentToDelete, setAppointmentToDelete] = useState<Appointment | null>(null);

  // Fetch appointments from Supabase, with local cache fallback
  const refreshAppointments = useCallback(async () => {
    try {
      const data = await fetchAppointments();
      setAppointments(data);
      saveLocalAppointments(data);
      setSyncStatus('live');
    } catch (err) {
      console.warn('Could not fetch from Supabase, loading local fallback:', err);
      const local = loadLocalAppointments();
      setAppointments(local);
      setSyncStatus('offline');
    }
  }, []);

  // Initialize and attach Realtime listener
  useEffect(() => {
    const today = formatDateToISO(new Date());
    setCurrentDate(today);
    setModalDefaultDate(today);

    refreshAppointments().finally(() => setIsLoaded(true));

    // Listen to changes in real-time across Bojan's and Dunja's phones
    const channel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'appointments' },
        () => {
          refreshAppointments();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [refreshAppointments]);

  // Save changes (creates or updates in Supabase and state immediately)
  const handleSaveAppointment = async (
    data: Omit<Appointment, 'id' | 'createdAt'> & { id?: string }
  ) => {
    // Optimistic UI update
    const tempId = data.id || `app-${Date.now()}`;
    const optimistic: Appointment = {
      ...data,
      id: tempId,
      createdAt: new Date().toISOString(),
    };

    setAppointments((prev) => {
      const exists = prev.some((a) => a.id === data.id);
      return exists ? prev.map((a) => (a.id === data.id ? optimistic : a)) : [...prev, optimistic];
    });

    try {
      const saved = await saveAppointmentToDb(data);
      setAppointments((prev) => prev.map((a) => (a.id === tempId ? saved : a)));
      setSyncStatus('live');
    } catch (err) {
      console.error('Failed to sync appointment to cloud database:', err);
      setSyncStatus('offline');
    }
  };

  const handleOpenEdit = (appointment: Appointment) => {
    setEditingAppointment(appointment);
    setModalDefaultDate(appointment.date);
    setModalFixedArtist(null);
    setIsModalOpen(true);
  };

  const handleOpenNew = (fixedArtist?: Artist, date?: string) => {
    setEditingAppointment(null);
    setModalDefaultDate(date || currentDate);
    setModalFixedArtist(fixedArtist || null);
    setIsModalOpen(true);
  };

  const handleOpenDelete = (id: string) => {
    const target = appointments.find((a) => a.id === id);
    if (target) {
      setAppointmentToDelete(target);
      setDeleteModalOpen(true);
    }
  };

  const handleConfirmDelete = async () => {
    if (!appointmentToDelete) return;
    const targetId = appointmentToDelete.id;

    // Optimistic remove
    setAppointments((prev) => prev.filter((a) => a.id !== targetId));
    setDeleteModalOpen(false);
    setAppointmentToDelete(null);

    try {
      await deleteAppointmentFromDb(targetId);
      setSyncStatus('live');
    } catch (err) {
      console.error('Failed to delete appointment from cloud database:', err);
      setSyncStatus('offline');
    }
  };

  const handleResetData = () => {
    refreshAppointments();
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-[#09090b] text-zinc-400 flex items-center justify-center">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <div className="w-2.5 h-2.5 rounded-full bg-zinc-400 animate-ping" />
          <span>Učitavanje studija...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col font-sans selection:bg-rose-500/30">
      {/* Sticky Studio Header */}
      <Header
        currentDate={currentDate}
        onDateChange={setCurrentDate}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        artistFilter={artistFilter}
        onArtistFilterChange={setArtistFilter}
        serviceFilter={serviceFilter}
        onServiceFilterChange={setServiceFilter}
        onOpenNewModal={() => handleOpenNew()}
        onResetData={handleResetData}
      />

      {/* Main View Area */}
      <main className="flex-1 pb-16">
        {viewMode === 'day' ? (
          <DayView
            currentDate={currentDate}
            appointments={appointments}
            artistFilter={artistFilter}
            serviceFilter={serviceFilter}
            onEdit={handleOpenEdit}
            onDelete={handleOpenDelete}
            onQuickAdd={(artist) => handleOpenNew(artist, currentDate)}
          />
        ) : viewMode === 'week' ? (
          <WeekView
            currentDate={currentDate}
            appointments={appointments}
            artistFilter={artistFilter}
            serviceFilter={serviceFilter}
            onSelectDate={(date) => {
              setCurrentDate(date);
              setViewMode('day');
            }}
            onEdit={handleOpenEdit}
            onQuickAddForDate={(date) => handleOpenNew(undefined, date)}
          />
        ) : (
          <MonthView
            currentDate={currentDate}
            appointments={appointments}
            artistFilter={artistFilter}
            serviceFilter={serviceFilter}
            onSelectDate={(date) => {
              setCurrentDate(date);
              setViewMode('day');
            }}
            onEdit={handleOpenEdit}
            onQuickAddForDate={(date) => handleOpenNew(undefined, date)}
          />
        )}
      </main>

      {/* Booking / Editing Modal */}
      <AppointmentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveAppointment}
        initialAppointment={editingAppointment}
        defaultDate={modalDefaultDate}
        fixedArtist={modalFixedArtist}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        clientName={appointmentToDelete?.clientName}
      />
    </div>
  );
}
