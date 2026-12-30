'use client';

import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

const KARACHI_TIME_ZONE = 'Asia/Karachi';

const timeWithSecondsFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: KARACHI_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: true,
});

const timeShortFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: KARACHI_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hour12: true,
});

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: KARACHI_TIME_ZONE,
  weekday: 'short',
  day: '2-digit',
  month: 'short',
});

function formatKarachiParts(now: Date) {
  return {
    fullTime: timeWithSecondsFormatter.format(now),
    shortTime: timeShortFormatter.format(now),
    dateLabel: dateFormatter.format(now),
  };
}

export function KarachiClockBadge() {
  const [clock, setClock] = useState<ReturnType<typeof formatKarachiParts> | null>(null);

  useEffect(() => {
    const syncClock = () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setClock(formatKarachiParts(new Date()));
    };

    syncClock();
    const intervalId = window.setInterval(syncClock, 1000);

    const handleVisibilityChange = () => {
      if (typeof document !== 'undefined' && !document.hidden) {
        setClock(formatKarachiParts(new Date()));
      }
    };

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityChange);
    }

    return () => {
      window.clearInterval(intervalId);
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
    };
  }, []);

  const displayDate = clock?.dateLabel ?? '---';
  const displayShortTime = clock?.shortTime ?? '--:-- --';
  const displayFullTime = clock?.fullTime ?? '--:--:-- --';

  return (
    <div
      title="Karachi, Pakistan Live Time (Asia/Karachi, UTC+5)"
      aria-label={`Karachi, Pakistan Live Time (Asia/Karachi, UTC+5): ${displayDate}, ${displayFullTime} PKT`}
      className="inline-flex h-9 shrink-0 items-center gap-1 sm:gap-1.5 rounded-lg border border-[#D4D8E8] bg-[#F4F6FC] px-2 sm:px-2.5 text-[11px] sm:text-xs text-[#000000] whitespace-nowrap dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
    >
      <Clock
        aria-hidden="true"
        className="h-3.5 w-3.5 shrink-0 text-[#0023BC] dark:text-[#B8F00F]"
      />
      <span className="hidden md:inline font-medium text-slate-600 dark:text-slate-400">
        {displayDate}
      </span>
      <span
        aria-hidden="true"
        className="hidden md:inline h-3 w-px bg-[#D4D8E8] dark:bg-slate-700"
      />
      <span className="sm:hidden font-mono text-[10px] font-bold tabular-nums text-[#000000] dark:text-white">
        {displayShortTime}
      </span>
      <span className="hidden sm:inline font-mono text-[11px] font-bold tabular-nums text-[#000000] dark:text-white">
        {displayFullTime}
      </span>
      <span className="rounded bg-[#EEF2FF] px-1 sm:px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-[#0023BC] dark:bg-[#B8F00F]/15 dark:text-[#B8F00F]">
        PKT
      </span>
    </div>
  );
}
