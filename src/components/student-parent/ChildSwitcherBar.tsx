'use client';

import { Plus, Users } from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { formatNumber } from '../../lib/types';

export function ChildSwitcherBar() {
  const {
    schools,
    activeRole,
    linkedChildren,
    activeChild,
    setActiveChildId,
    openAddChildModal,
  } = useTenant();

  if (activeRole !== 'STUDENT_PARENT') return null;

  return (
    <div className="border-b border-[#D4D8E8] bg-white px-4 py-2.5 lg:px-6">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 shrink-0">
            <Users className="h-3.5 w-3.5 text-[#0023BC]" />
            <span>Enrolled Profiles</span>
            <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#000000] tabular-nums">
              {formatNumber(linkedChildren.length)}
            </span>
          </div>

          <div
            role="group"
            aria-label="Switch active student profile"
            className="flex flex-wrap items-center gap-1.5"
          >
            {linkedChildren.map((child, idx) => {
              const isSelected = child.id === activeChild.id;
              const campus = schools.find((s) => s.id === child.schoolId);
              return (
                <button
                  key={child.id}
                  type="button"
                  onClick={() => setActiveChildId(child.id, true)}
                  aria-pressed={isSelected}
                  title={`${child.fullName} · ${child.grade} ${child.section} · ${campus?.name ?? ''}`}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0023BC]/35 ${
                    isSelected
                      ? 'border-[#000000] bg-[#000000] text-white'
                      : 'border-[#D4D8E8] bg-[#F4F6FC] text-slate-700 hover:border-[#A5B4FC] hover:bg-white hover:text-[#000000]'
                  }`}
                >
                  <span
                    className={`font-mono text-[10px] tabular-nums ${
                      isSelected ? 'text-slate-300' : 'text-slate-400'
                    }`}
                  >
                    Profile {idx + 1}
                  </span>
                  <span className="font-semibold">{child.fullName}</span>
                  <span
                    className={`hidden sm:inline text-[11px] ${
                      isSelected ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    · {child.grade}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={openAddChildModal}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-[#0023BC] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#001B91] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0023BC]/35 whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Student Profile</span>
        </button>
      </div>
    </div>
  );
}
