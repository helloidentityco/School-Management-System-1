'use client';

import React, { useEffect, useState } from 'react';
import { minutesToHHMM, parseTimeToMinutes } from '../../lib/attendance-utils';

export interface TimeInput12hProps {
  id?: string;
  /** Internal stored value in 24-hour "HH:mm" (or empty string ""). */
  value: string;
  /** Emits validated internal 24-hour "HH:mm" (or empty string ""). */
  onChange: (hhmm: string) => void;
  ariaLabel?: string;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  toggleClassName?: string;
  disabled?: boolean;
  title?: string;
}

type Meridiem = 'AM' | 'PM';

function pad2(n: number): string {
  return String(Math.floor(n)).padStart(2, '0');
}

function split24To12(hhmm?: string | null): { text: string; meridiem: Meridiem } {
  const mins = parseTimeToMinutes(hhmm);
  if (mins === null) {
    return { text: '', meridiem: 'AM' };
  }
  const h24 = Math.floor(mins / 60);
  const m = mins % 60;
  const meridiem: Meridiem = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return { text: `${pad2(h12)}:${pad2(m)}`, meridiem };
}

function to24HHMM(h12: number, m: number, meridiem: Meridiem): string {
  let h24 = h12 % 12;
  if (meridiem === 'PM') h24 += 12;
  return minutesToHHMM(h24 * 60 + m);
}

function formatDraft12(raw: string): string {
  const cleaned = raw.replace(/[^\d:]/g, '');
  if (cleaned.includes(':')) {
    const [hPart = '', mPart = ''] = cleaned.split(':');
    const h = hPart.replace(/\D/g, '').slice(0, 2);
    const m = mPart.replace(/\D/g, '').slice(0, 2);
    return `${h}:${m}`;
  }
  const digits = cleaned.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}:${digits.slice(2)}`;
}

function parseCompleted12(
  text: string,
  fallbackMeridiem: Meridiem
): { h12: number; m: number; meridiem: Meridiem } | null {
  const trimmed = text.trim();
  if (!trimmed) return null;

  const colonMatch = trimmed.match(/^(\d{1,2}):(\d{1,2})$/);
  if (colonMatch) {
    const h = parseInt(colonMatch[1], 10);
    const m = parseInt(colonMatch[2], 10);
    if (m < 0 || m > 59) return null;
    // Allow pasting 24-hour values (e.g. 14:00) and automatically convert to 02:00 PM
    if (h >= 13 && h <= 23) return { h12: h - 12, m, meridiem: 'PM' };
    if (h === 0) return { h12: 12, m, meridiem: 'AM' };
    if (h >= 1 && h <= 12) return { h12: h, m, meridiem: fallbackMeridiem };
    return null;
  }

  const digits = trimmed.replace(/\D/g, '');
  if (digits.length === 4) {
    const h = parseInt(digits.slice(0, 2), 10);
    const m = parseInt(digits.slice(2, 4), 10);
    if (m < 0 || m > 59) return null;
    if (h >= 13 && h <= 23) return { h12: h - 12, m, meridiem: 'PM' };
    if (h === 0) return { h12: 12, m, meridiem: 'AM' };
    if (h >= 1 && h <= 12) return { h12: h, m, meridiem: fallbackMeridiem };
    return null;
  }

  if (digits.length === 1 || digits.length === 2) {
    const h = parseInt(digits, 10);
    if (h >= 13 && h <= 23) return { h12: h - 12, m: 0, meridiem: 'PM' };
    if (h === 0) return { h12: 12, m: 0, meridiem: 'AM' };
    if (h >= 1 && h <= 12) return { h12: h, m: 0, meridiem: fallbackMeridiem };
  }

  return null;
}

/**
 * Locale-independent 12-hour AM/PM time input control (01:00 AM – 12:59 PM).
 * Never displays 13:00/14:00/17:00 in the UI while emitting validated internal
 * 24-hour "HH:mm" strings for payroll/late math and storage backward compatibility.
 */
export function TimeInput12h({
  id,
  value,
  onChange,
  ariaLabel,
  placeholder = 'hh:mm',
  className = '',
  inputClassName = '',
  toggleClassName = '',
  disabled = false,
  title = '12-hour format (hh:mm AM/PM PKT)',
}: TimeInput12hProps) {
  const initial = split24To12(value);
  const [draft, setDraft] = useState<string>(initial.text);
  const [meridiem, setMeridiem] = useState<Meridiem>(initial.meridiem);
  const [isInvalid, setIsInvalid] = useState(false);

  // Sync external updates (e.g., Now (PKT) button, date switch, clear button)
  useEffect(() => {
    const next = split24To12(value);
    setDraft(next.text);
    if (value && parseTimeToMinutes(value) !== null) {
      setMeridiem(next.meridiem);
    }
    setIsInvalid(false);
  }, [value]);

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatDraft12(e.target.value);
    setDraft(formatted);

    if (!formatted) {
      setIsInvalid(false);
      onChange('');
      return;
    }

    if (/^\d{2}:\d{2}$/.test(formatted)) {
      const parsed = parseCompleted12(formatted, meridiem);
      if (parsed) {
        setIsInvalid(false);
        setMeridiem(parsed.meridiem);
        const normalizedDisplay = `${pad2(parsed.h12)}:${pad2(parsed.m)}`;
        if (normalizedDisplay !== formatted) {
          setDraft(normalizedDisplay);
        }
        onChange(to24HHMM(parsed.h12, parsed.m, parsed.meridiem));
      } else {
        setIsInvalid(true);
      }
      return;
    }

    setIsInvalid(false);
  };

  const handleBlur = () => {
    if (!draft.trim()) {
      setDraft('');
      setIsInvalid(false);
      if (value) onChange('');
      return;
    }

    const parsed = parseCompleted12(draft, meridiem);
    if (!parsed) {
      setIsInvalid(true);
      return;
    }

    setIsInvalid(false);
    setMeridiem(parsed.meridiem);
    setDraft(`${pad2(parsed.h12)}:${pad2(parsed.m)}`);
    const next24 = to24HHMM(parsed.h12, parsed.m, parsed.meridiem);
    if (next24 !== value) {
      onChange(next24);
    }
  };

  const handleToggleMeridiem = () => {
    if (disabled) return;
    const nextMeridiem: Meridiem = meridiem === 'AM' ? 'PM' : 'AM';
    setMeridiem(nextMeridiem);

    if (!draft.trim()) return;
    const parsed = parseCompleted12(draft, nextMeridiem);
    if (parsed) {
      setIsInvalid(false);
      setDraft(`${pad2(parsed.h12)}:${pad2(parsed.m)}`);
      onChange(to24HHMM(parsed.h12, parsed.m, nextMeridiem));
    }
  };

  const invalidRingClass = isInvalid
    ? 'border-rose-400 text-rose-700 focus-within:border-rose-500 dark:border-rose-500 dark:text-rose-300'
    : '';

  return (
    <div
      title={isInvalid ? 'Enter valid 12-hour time (01:00–12:59)' : title}
      className={`inline-flex items-center overflow-hidden rounded-md border border-[#D4D8E8] bg-white focus-within:border-[#0023BC] focus-within:ring-2 focus-within:ring-[#0023BC]/20 dark:border-slate-700 dark:bg-slate-900 ${className} ${invalidRingClass}`.trim()}
    >
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        spellCheck={false}
        maxLength={5}
        disabled={disabled}
        value={draft}
        onChange={handleTextChange}
        onBlur={handleBlur}
        placeholder={placeholder}
        aria-label={ariaLabel}
        aria-invalid={isInvalid || undefined}
        className={`h-full min-w-0 flex-1 bg-transparent px-1.5 font-mono text-[11px] font-semibold text-[#000000] tabular-nums focus:outline-none dark:text-white ${inputClassName}`.trim()}
      />
      <button
        type="button"
        onClick={handleToggleMeridiem}
        disabled={disabled}
        aria-label={`Switch AM/PM (currently ${meridiem})`}
        className={`h-full shrink-0 border-l border-[#D4D8E8] px-1.5 font-mono text-[10px] font-bold transition-colors whitespace-nowrap dark:border-slate-700 ${
          meridiem === 'PM'
            ? 'bg-[#EEF2FF] text-[#0023BC] hover:bg-[#dfe7ff] dark:bg-[#0023BC]/30 dark:text-[#B8F00F]'
            : 'bg-[#F4F6FC] text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200'
        } ${toggleClassName}`.trim()}
      >
        {meridiem}
      </button>
    </div>
  );
}
