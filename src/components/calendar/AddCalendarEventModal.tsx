'use client';

import React, { useEffect, useState } from 'react';
import { AlertCircle, CalendarPlus, X } from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  CALENDAR_CATEGORIES,
  CalendarEventCategory,
  getTodayIsoDate,
} from '../../lib/types';

interface AddCalendarEventModalProps {
  open: boolean;
  initialDate?: string;
  onClose: () => void;
}

export function AddCalendarEventModal({
  open,
  initialDate,
  onClose,
}: AddCalendarEventModalProps) {
  const { activeSchool, addCalendarEvent } = useTenant();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CalendarEventCategory>('School Event');
  const [startDate, setStartDate] = useState(() => initialDate || getTodayIsoDate());
  const [endDate, setEndDate] = useState(() => initialDate || getTodayIsoDate());
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    const baseDate = initialDate || getTodayIsoDate();
    setTitle('');
    setCategory('School Event');
    setStartDate(baseDate);
    setEndDate(baseDate);
    setDescription('');
    setError('');
  }, [open, initialDate]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3) {
      setError('Enter an event title (at least 3 characters).');
      return;
    }
    if (!startDate || !endDate) {
      setError('Select both start and end dates.');
      return;
    }
    if (endDate < startDate) {
      setError('End date must be on or after the start date.');
      return;
    }
    if (description.trim().length < 5) {
      setError('Provide a short description for this calendar event.');
      return;
    }

    addCalendarEvent({
      schoolId: activeSchool.id,
      title: title.trim(),
      category,
      startDate,
      endDate,
      description: description.trim(),
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-calendar-event-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-[#000000]/50 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-[#D4D8E8] bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#0023BC]">
              <CalendarPlus className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="add-calendar-event-title"
                className="font-display text-base font-bold text-[#000000]"
              >
                Add Calendar Event
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Schedule an academic milestone or holiday for{' '}
                <span className="font-semibold text-[#000000]">{activeSchool.name}</span>.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#000000]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 px-6 py-5">
          <div>
            <label htmlFor="cal-title" className="block text-xs font-semibold text-[#000000]">
              Event Title <span className="text-rose-600">*</span>
            </label>
            <input
              id="cal-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError('');
              }}
              placeholder="e.g., Winter Break, Science Olympiad, Parent-Teacher Conference"
              className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 text-sm text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
            />
          </div>

          <div>
            <label htmlFor="cal-category" className="block text-xs font-semibold text-[#000000]">
              Category
            </label>
            <select
              id="cal-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as CalendarEventCategory)}
              className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 text-sm text-[#000000] focus:border-[#0023BC] focus:outline-none"
            >
              {CALENDAR_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="cal-start" className="block text-xs font-semibold text-[#000000]">
                Start Date <span className="text-rose-600">*</span>
              </label>
              <input
                id="cal-start"
                type="date"
                value={startDate}
                onChange={(e) => {
                  const next = e.target.value;
                  setStartDate(next);
                  if (endDate && next > endDate) setEndDate(next);
                  setError('');
                }}
                className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 font-mono text-xs text-[#000000] focus:border-[#0023BC] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="cal-end" className="block text-xs font-semibold text-[#000000]">
                End Date <span className="text-rose-600">*</span>
              </label>
              <input
                id="cal-end"
                type="date"
                value={endDate}
                min={startDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setError('');
                }}
                className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 font-mono text-xs text-[#000000] focus:border-[#0023BC] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="cal-desc" className="block text-xs font-semibold text-[#000000]">
              Description <span className="text-rose-600">*</span>
            </label>
            <textarea
              id="cal-desc"
              rows={3}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setError('');
              }}
              placeholder="Include schedule timing, venue, or attendance instructions..."
              className="mt-1 block w-full rounded-lg border border-[#D4D8E8] px-3 py-2 text-sm text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
            />
          </div>

          {error && (
            <p className="flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 items-center rounded-lg border border-[#D4D8E8] bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0023BC] px-4 text-xs font-semibold text-white hover:bg-[#001B91]"
            >
              <CalendarPlus className="h-3.5 w-3.5" />
              <span>Save Event</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
