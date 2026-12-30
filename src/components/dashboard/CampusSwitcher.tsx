'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Building2, Check, ChevronDown, CornerDownRight, Lock, Plus, ShieldCheck } from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  formatNumber,
  getChildBranches,
  hasAnyAssociateCampusPermission,
  isMainSchool,
} from '../../lib/types';
import { CampusLevelBadge } from '../ui/BrandMark';

export function CampusSwitcher() {
  const {
    schools,
    mainSchools,
    activeSchool,
    setActiveSchoolId,
    currentUser,
    isSuperAdminSession,
  } = useTenant();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const activeIsMain = isMainSchool(activeSchool);

  // Determine which Main Schools (and child branches) this logged-in session is allowed to switch between.
  const assignedSchool = currentUser?.schoolId
    ? schools.find((s) => s.id === currentUser.schoolId) ?? null
    : null;

  const isAssociateWithCampusAccess =
    currentUser?.role === 'ASSOCIATE_ADMIN' &&
    hasAnyAssociateCampusPermission(currentUser);

  const isPlatformSwitcherRole = isSuperAdminSession || isAssociateWithCampusAccess;

  const isMainSchoolAdmin =
    !isPlatformSwitcherRole &&
    currentUser?.role === 'SCHOOL_ADMIN' &&
    assignedSchool !== null &&
    assignedSchool.parentSchoolId === null;

  const visibleMainSchools = isPlatformSwitcherRole
    ? mainSchools
    : isMainSchoolAdmin && assignedSchool
    ? [assignedSchool]
    : [];

  const ownBranches =
    isMainSchoolAdmin && assignedSchool
      ? getChildBranches(schools, assignedSchool.id)
      : [];

  const canSwitchCampuses =
    isPlatformSwitcherRole || (isMainSchoolAdmin && ownBranches.length > 0);

  if (currentUser?.role === 'ASSOCIATE_ADMIN' && !isAssociateWithCampusAccess) {
    return (
      <div
        title="Platform Associate Admin"
        className="flex h-9 w-auto max-w-[200px] min-w-0 overflow-hidden items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50/80 px-2.5 text-left text-xs font-semibold text-blue-900"
      >
        <ShieldCheck className="h-4 w-4 shrink-0 text-blue-800" />
        <span className="min-w-0 truncate">Associate Admin</span>
      </div>
    );
  }

  // Locked single-campus identity chip for Branch Admin, Teacher, Student/Parent, or single-campus Main School Admin
  if (!canSwitchCampuses) {
    return (
      <div
        title={`Locked to ${activeSchool.name} (${activeIsMain ? 'Main School' : 'Branch'})`}
        className="flex h-9 w-auto max-w-[165px] sm:max-w-[210px] xl:max-w-[240px] min-w-0 overflow-hidden items-center gap-1.5 sm:gap-2 rounded-lg border border-[#D4D8E8] bg-slate-50/80 px-2 sm:px-2.5 text-left text-xs sm:text-sm"
      >
        <Building2 className="h-4 w-4 shrink-0 text-slate-500" />
        <span className="min-w-0 truncate font-medium text-[#000000]">
          {activeSchool.name}
        </span>
        <CampusLevelBadge isMain={activeIsMain} />
        <Lock className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative min-w-0 max-w-full">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        title={activeSchool.name}
        className={`flex h-9 w-auto max-w-[165px] sm:max-w-[210px] xl:max-w-[240px] min-w-0 overflow-hidden items-center gap-1.5 sm:gap-2 rounded-lg border px-2 sm:px-2.5 text-left text-xs sm:text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0023BC]/30 ${
          isSuperAdminSession
            ? 'border-[#0023BC]/40 bg-[#EEF2FF]/70 hover:border-[#0023BC] hover:bg-[#EEF2FF]'
            : 'border-[#D4D8E8] bg-white hover:border-slate-300 hover:bg-slate-50'
        }`}
      >
        <Building2
          className={`h-4 w-4 shrink-0 ${
            isSuperAdminSession ? 'text-[#0023BC]' : 'text-slate-500'
          }`}
        />
        <span className="min-w-0 truncate font-semibold text-[#000000]">
          {activeSchool.name}
        </span>
        <CampusLevelBadge isMain={activeIsMain} />
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-slate-500 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Select campus"
          className="absolute left-0 z-50 mt-2 w-[min(320px,calc(100vw-1.5rem))] sm:w-[360px] origin-top-left rounded-xl border border-[#D4D8E8] bg-white shadow-lg ring-1 ring-slate-900/5"
        >
          <div className="border-b border-slate-100 px-3.5 py-2.5">
            <p className="text-xs font-semibold text-[#000000]">
              {isSuperAdminSession ? 'Switch Active Campus (Full Access)' : 'Switch Network Campus'}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {isSuperAdminSession
                ? 'Manage any Main School or Level 2 Branch Campus A-to-Z in real time'
                : 'Scoped to your Main School and linked Level 2 branches'}
            </p>
          </div>

          <div className="max-h-[340px] overflow-y-auto p-1.5">
            {visibleMainSchools.map((mainSchool) => {
              const branches = getChildBranches(schools, mainSchool.id);
              const isSelectedMain = activeSchool.id === mainSchool.id;

              return (
                <div key={mainSchool.id} className="mb-1.5 last:mb-0">
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelectedMain}
                    onClick={() => {
                      setActiveSchoolId(mainSchool.id);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors ${
                      isSelectedMain
                        ? 'bg-[#EEF2FF]/80 text-[#000000]'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold text-[#000000]">
                          {mainSchool.name}
                        </span>
                        <CampusLevelBadge isMain />
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                        {`${mainSchool.city} · ${formatNumber(mainSchool.stats.studentsCount)} students · ${branches.length} ${
                          branches.length === 1 ? 'branch' : 'branches'
                        }`}
                      </p>
                    </div>
                    {isSelectedMain && <Check className="h-4 w-4 shrink-0 text-[#0023BC]" />}
                  </button>

                  {branches.length > 0 && (
                    <div className="mt-0.5 space-y-0.5 pl-4">
                      {branches.map((branch) => {
                        const isSelectedBranch = activeSchool.id === branch.id;
                        return (
                          <button
                            key={branch.id}
                            type="button"
                            role="option"
                            aria-selected={isSelectedBranch}
                            onClick={() => {
                              setActiveSchoolId(branch.id);
                              setOpen(false);
                            }}
                            className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left transition-colors ${
                              isSelectedBranch
                                ? 'bg-[#EEF2FF]/80 text-[#000000]'
                                : 'text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            <div className="flex min-w-0 flex-1 items-start gap-2">
                              <CornerDownRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="truncate text-[13px] font-medium text-[#000000]">
                                    {branch.name}
                                  </span>
                                  <CampusLevelBadge isMain={false} />
                                </div>
                                <p className="text-[11px] text-slate-500 tabular-nums">
                                  {`${branch.city} · ${formatNumber(branch.stats.studentsCount)} students`}
                                </p>
                              </div>
                            </div>
                            {isSelectedBranch && (
                              <Check className="h-4 w-4 shrink-0 text-[#0023BC]" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {isSuperAdminSession && (
            <div className="border-t border-slate-100 p-1.5">
              <Link
                href="/register-school"
                onClick={() => setOpen(false)}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-[#0023BC] transition-colors hover:bg-[#EEF2FF]"
              >
                <Plus className="h-3.5 w-3.5 shrink-0" />
                <span>Register a new Main School (7-day trial)</span>
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
