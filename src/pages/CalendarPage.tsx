import { useMemo, useState } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Lock,
  Plus,
  Trash2,
} from 'lucide-react';
import { useTenant } from '../context/TenantContext';
import {
  CALENDAR_CATEGORIES,
  CalendarEvent,
  CalendarEventCategory,
  formatIsoDateReadable,
  formatNumber,
  getTodayIsoDate,
  isAdminRole,
  isMainSchool,
} from '../lib/types';
import { CampusLevelBadge } from '../components/ui/BrandMark';
import { AddCalendarEventModal } from '../components/calendar/AddCalendarEventModal';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getCategoryStyles(category: CalendarEventCategory): {
  badge: string;
  chip: string;
  dot: string;
} {
  switch (category) {
    case 'Holiday':
      return {
        badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200/80',
        chip: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        dot: 'bg-emerald-500',
      };
    case 'Exam':
      return {
        badge: 'bg-rose-50 text-rose-700 ring-rose-200/80',
        chip: 'bg-rose-50 text-rose-800 border-rose-200',
        dot: 'bg-rose-500',
      };
    case 'PTM':
      return {
        badge: 'bg-amber-50 text-amber-800 ring-amber-200/80',
        chip: 'bg-amber-50 text-amber-900 border-amber-200',
        dot: 'bg-amber-500',
      };
    default:
      return {
        badge: 'bg-[#EEF2FF] text-[#001B91] ring-[#C7D2FE]',
        chip: 'bg-[#EEF2FF] text-[#001B91] border-[#C7D2FE]',
        dot: 'bg-[#0023BC]',
      };
  }
}

function toIsoDate(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

function eventOverlapsDate(ev: CalendarEvent, isoDate: string): boolean {
  return ev.startDate <= isoDate && isoDate <= ev.endDate;
}

function eventOverlapsMonth(ev: CalendarEvent, year: number, monthIndex: number): boolean {
  const firstDay = toIsoDate(year, monthIndex, 1);
  const lastDayNum = new Date(year, monthIndex + 1, 0).getDate();
  const lastDay = toIsoDate(year, monthIndex, lastDayNum);
  return ev.startDate <= lastDay && ev.endDate >= firstDay;
}

export function CalendarPage() {
  const {
    schools,
    activeSchool,
    activeRole,
    currentStudent,
    calendarEvents,
    activeCalendarEvents,
    deleteCalendarEvent,
    hasCampusPermission,
  } = useTenant();

  const displayCampus =
    activeRole === 'STUDENT_PARENT' && currentStudent
      ? schools.find((s) => s.id === currentStudent.schoolId) ?? activeSchool
      : activeSchool;

  const scopedCalendarEvents = useMemo(() => {
    if (activeRole === 'STUDENT_PARENT') {
      return calendarEvents.filter((e) => e.schoolId === displayCampus.id);
    }
    return activeCalendarEvents;
  }, [activeRole, calendarEvents, displayCampus.id, activeCalendarEvents]);

  const todayIso = getTodayIsoDate();
  const todayObj = new Date(`${todayIso}T00:00:00`);

  const [viewYear, setViewYear] = useState<number>(todayObj.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(todayObj.getMonth());
  const [selectedCategory, setSelectedCategory] = useState<'All' | CalendarEventCategory>('All');
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [agendaScope, setAgendaScope] = useState<'month' | 'year'>('month');
  const [modalOpen, setModalOpen] = useState(false);

  const canManage = isAdminRole(activeRole) || hasCampusPermission('calendar');

  const yearOptions = useMemo(() => {
    const base = todayObj.getFullYear();
    return [base - 1, base, base + 1, base + 2];
  }, [todayObj]);

  const filteredEvents = useMemo(() => {
    return scopedCalendarEvents
      .filter((ev) => selectedCategory === 'All' || ev.category === selectedCategory)
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
  }, [scopedCalendarEvents, selectedCategory]);

  const monthEvents = useMemo(
    () => filteredEvents.filter((ev) => eventOverlapsMonth(ev, viewYear, viewMonth)),
    [filteredEvents, viewYear, viewMonth]
  );

  const agendaEvents = useMemo(() => {
    if (selectedDate) {
      return filteredEvents.filter((ev) => eventOverlapsDate(ev, selectedDate));
    }
    if (agendaScope === 'year') {
      const yearPrefix = `${viewYear}-`;
      return filteredEvents.filter(
        (ev) => ev.startDate.startsWith(yearPrefix) || ev.endDate.startsWith(yearPrefix)
      );
    }
    return monthEvents;
  }, [filteredEvents, monthEvents, selectedDate, agendaScope, viewYear]);

  // Build calendar grid cells (leading blanks + days of month)
  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ iso: string | null; dayNum: number | null }> = [];

    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ iso: null, dayNum: null });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push({ iso: toIsoDate(viewYear, viewMonth, day), dayNum: day });
    }
    while (cells.length % 7 !== 0) {
      cells.push({ iso: null, dayNum: null });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const handlePrevMonth = () => {
    setSelectedDate(null);
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    setSelectedDate(null);
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleGoToday = () => {
    setViewYear(todayObj.getFullYear());
    setViewMonth(todayObj.getMonth());
    setSelectedDate(todayIso);
  };

  const categoryCounts = useMemo(() => {
    return CALENDAR_CATEGORIES.reduce(
      (acc, cat) => {
        acc[cat] = scopedCalendarEvents.filter((e) => e.category === cat).length;
        return acc;
      },
      {} as Record<CalendarEventCategory, number>
    );
  }, [scopedCalendarEvents]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold text-[#0023BC]">
              {activeRole === 'STUDENT_PARENT' && currentStudent
                ? `${currentStudent.name} · Campus Calendar`
                : 'Academic Schedule & Milestones'}
            </p>
            <CampusLevelBadge isMain={isMainSchool(displayCampus)} />
            {!canManage && (
              <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                <Lock className="h-3 w-3" />
                <span>Read-Only</span>
              </span>
            )}
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#000000]">
            Yearly Academic &amp; Events Calendar
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Holidays, examination blocks, parent-teacher meetings, and campus events for{' '}
            <span className="font-semibold text-[#000000]">{displayCampus.name}</span>.
          </p>
        </div>

        {canManage && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0023BC] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#001B91] whitespace-nowrap self-start sm:self-auto"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Calendar Event</span>
          </button>
        )}
      </div>

      {/* Category Filter + Summary Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D4D8E8] bg-white p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              selectedCategory === 'All'
                ? 'bg-[#000000] text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-[#000000]'
            }`}
          >
            <span>All Categories</span>
            <span className="font-mono text-[11px] opacity-80 tabular-nums">
              ({formatNumber(scopedCalendarEvents.length)})
            </span>
          </button>

          {CALENDAR_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            const styles = getCategoryStyles(cat);
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[#000000] bg-[#000000] text-white'
                    : 'border-[#D4D8E8] bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${styles.dot}`} />
                <span>{cat}</span>
                <span className="font-mono text-[11px] opacity-75 tabular-nums">
                  ({formatNumber(categoryCounts[cat])})
                </span>
              </button>
            );
          })}
        </div>

        {/* Month / Year Navigator */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Previous month"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D4D8E8] bg-white text-slate-600 hover:bg-slate-50 hover:text-[#000000]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <select
            aria-label="Select month"
            value={viewMonth}
            onChange={(e) => {
              setViewMonth(Number(e.target.value));
              setSelectedDate(null);
            }}
            className="h-8 rounded-lg border border-[#D4D8E8] bg-white px-2.5 text-xs font-semibold text-[#000000] focus:border-[#0023BC] focus:outline-none"
          >
            {MONTH_NAMES.map((mName, idx) => (
              <option key={mName} value={idx}>
                {mName}
              </option>
            ))}
          </select>

          <select
            aria-label="Select year"
            value={viewYear}
            onChange={(e) => {
              setViewYear(Number(e.target.value));
              setSelectedDate(null);
            }}
            className="h-8 rounded-lg border border-[#D4D8E8] bg-white px-2.5 font-mono text-xs font-semibold text-[#000000] tabular-nums focus:border-[#0023BC] focus:outline-none"
          >
            {yearOptions.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Next month"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D4D8E8] bg-white text-slate-600 hover:bg-slate-50 hover:text-[#000000]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handleGoToday}
            className="inline-flex h-8 items-center rounded-lg border border-[#D4D8E8] bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Today
          </button>
        </div>
      </div>

      {/* 12-Column Split: Monthly Calendar Grid + Upcoming Events Agenda */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Monthly Calendar Grid */}
        <div className="lg:col-span-7 rounded-xl border border-[#D4D8E8] bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="font-display text-base font-semibold text-[#000000]">
                {MONTH_NAMES[viewMonth]} {viewYear}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Click any date to filter the agenda panel by day.
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {formatNumber(monthEvents.length)} {monthEvents.length === 1 ? 'event' : 'events'}
            </span>
          </div>

          <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/70">
            {WEEKDAYS.map((wd) => (
              <div
                key={wd}
                className="py-2.5 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-500"
              >
                {wd}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-slate-100">
            {calendarCells.map((cell, index) => {
              if (!cell.iso || !cell.dayNum) {
                return <div key={`blank-${index}`} className="min-h-[82px] bg-slate-50/40" />;
              }

              const iso = cell.iso;
              const isToday = iso === todayIso;
              const isSelected = iso === selectedDate;
              const dayEvents = monthEvents.filter((ev) => eventOverlapsDate(ev, iso));

              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setSelectedDate(isSelected ? null : iso)}
                  className={`group flex min-h-[82px] flex-col items-start p-2 text-left transition-colors ${
                    isSelected
                      ? 'bg-[#EEF2FF]/70 ring-1 ring-inset ring-[#0023BC]'
                      : 'bg-white hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-md font-mono text-xs font-semibold tabular-nums ${
                      isToday
                        ? 'bg-[#0023BC] text-white'
                        : isSelected
                        ? 'text-[#0023BC]'
                        : 'text-[#000000]'
                    }`}
                  >
                    {cell.dayNum}
                  </span>

                  <div className="mt-1.5 flex w-full flex-col gap-1">
                    {dayEvents.slice(0, 2).map((ev) => {
                      const styles = getCategoryStyles(ev.category);
                      return (
                        <span
                          key={ev.id}
                          className={`truncate rounded border px-1.5 py-0.5 text-[10px] font-medium leading-tight ${styles.chip}`}
                          title={`${ev.title} (${ev.category})`}
                        >
                          {ev.title}
                        </span>
                      );
                    })}
                    {dayEvents.length > 2 && (
                      <span className="px-1 font-mono text-[10px] font-medium text-slate-500 tabular-nums">
                        +{dayEvents.length - 2} more
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Upcoming Events Agenda List */}
        <div className="lg:col-span-5 rounded-xl border border-[#D4D8E8] bg-white overflow-hidden flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="font-display text-sm font-semibold text-[#000000]">
                {selectedDate
                  ? `Events on ${formatIsoDateReadable(selectedDate)}`
                  : agendaScope === 'year'
                  ? `${viewYear} Academic Agenda`
                  : `${MONTH_NAMES[viewMonth]} ${viewYear} Agenda`}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {selectedDate
                  ? 'Showing events overlapping the selected date'
                  : 'Chronological schedule of campus events'}
              </p>
            </div>

            {selectedDate ? (
              <button
                type="button"
                onClick={() => setSelectedDate(null)}
                className="text-xs font-semibold text-[#0023BC] hover:underline"
              >
                Clear Day Filter
              </button>
            ) : (
              <div className="inline-flex items-center rounded-lg border border-[#D4D8E8] bg-slate-50 p-0.5">
                <button
                  type="button"
                  onClick={() => setAgendaScope('month')}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    agendaScope === 'month'
                      ? 'bg-white text-[#000000] shadow-xs'
                      : 'text-slate-600 hover:text-[#000000]'
                  }`}
                >
                  Month
                </button>
                <button
                  type="button"
                  onClick={() => setAgendaScope('year')}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    agendaScope === 'year'
                      ? 'bg-white text-[#000000] shadow-xs'
                      : 'text-slate-600 hover:text-[#000000]'
                  }`}
                >
                  Full Year
                </button>
              </div>
            )}
          </div>

          {agendaEvents.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                <CalendarDays className="h-5 w-5" />
              </div>
              <h3 className="mt-3 font-display text-sm font-semibold text-[#000000]">
                No events scheduled
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                {canManage
                  ? 'Add a holiday, exam block, PTM, or school event to populate this period.'
                  : 'Switch months or choose Full Year to inspect other academic milestones.'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 overflow-y-auto max-h-[560px]">
              {agendaEvents.map((ev) => {
                const styles = getCategoryStyles(ev.category);
                const isSingleDay = ev.startDate === ev.endDate;

                return (
                  <div key={ev.id} className="p-4 hover:bg-slate-50/60">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${styles.badge}`}
                          >
                            {ev.category}
                          </span>
                          <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                            {isSingleDay
                              ? formatIsoDateReadable(ev.startDate)
                              : `${formatIsoDateReadable(ev.startDate)} – ${formatIsoDateReadable(
                                  ev.endDate
                                )}`}
                          </span>
                        </div>
                        <h3 className="mt-2 font-display text-sm font-semibold text-[#000000]">
                          {ev.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          {ev.description}
                        </p>
                      </div>

                      {canManage && (
                        <button
                          type="button"
                          onClick={() => deleteCalendarEvent(ev.id)}
                          aria-label={`Delete ${ev.title}`}
                          title="Delete event"
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-transparent text-slate-400 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <AddCalendarEventModal
        open={modalOpen}
        initialDate={selectedDate ?? undefined}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
