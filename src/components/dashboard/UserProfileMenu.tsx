import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  ChevronDown,
  LogOut,
  RotateCcw,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { IdentityLogo } from '../brand/IdentityLogo';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function UserProfileMenu() {
  const {
    currentUser,
    schools,
    activeDisplayRoleLabel,
    isSuperAdminSession,
    isImpersonating,
    logout,
    exitSuperAdminPreview,
    resetDemoData,
  } = useTenant();

  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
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

  if (!currentUser) return null;

  const assignedSchool = currentUser.schoolId
    ? schools.find((s) => s.id === currentUser.schoolId) ?? null
    : null;
  const initials = getInitials(currentUser.name);

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div ref={menuRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Account menu"
        className="flex h-9 shrink-0 whitespace-nowrap items-center gap-1.5 sm:gap-2 rounded-lg border border-[#D4D8E8] bg-white pl-1.5 pr-1.5 sm:pr-2.5 text-left transition-colors hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0023BC]/30"
      >
        <span
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[11px] font-semibold ${
            isSuperAdminSession
              ? 'bg-[#000000] text-white'
              : 'bg-[#E5EAFF] text-[#0023BC]'
          }`}
        >
          {initials}
        </span>
        <div className="hidden md:block min-w-0 max-w-[120px] 2xl:max-w-[168px]">
          <p className="truncate text-xs font-semibold leading-tight text-[#000000]">
            {currentUser.name}
          </p>
          <p className="truncate text-[10px] font-medium leading-tight text-[#0023BC]">
            {isImpersonating ? 'Super Admin · Preview' : activeDisplayRoleLabel}
          </p>
        </div>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="User profile options"
          className="absolute right-0 z-50 mt-2 w-[min(18rem,calc(100vw-1.5rem))] origin-top-right rounded-xl border border-[#D4D8E8] bg-white shadow-lg ring-1 ring-slate-900/5"
        >
          {/* User identity block */}
          <div className="border-b border-slate-100 p-4">
            <div className="flex items-start gap-3">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                  isSuperAdminSession
                    ? 'bg-[#000000] text-white'
                    : 'bg-[#E5EAFF] text-[#0023BC]'
                }`}
              >
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#000000]">
                  {currentUser.name}
                </p>
                <p className="truncate text-xs text-slate-500">{currentUser.email}</p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium ${
                      isSuperAdminSession
                        ? 'bg-[#000000] text-white'
                        : 'bg-[#EEF2FF] text-[#0023BC] ring-1 ring-[#C7D2FE]'
                    }`}
                  >
                    {isSuperAdminSession ? (
                      <ShieldCheck className="h-3 w-3" />
                    ) : (
                      <UserCheck className="h-3 w-3" />
                    )}
                    {isSuperAdminSession ? 'Super Admin' : activeDisplayRoleLabel}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-2 text-[11px] text-slate-600">
              <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="truncate">
                {assignedSchool
                  ? `${assignedSchool.name} (${
                      assignedSchool.parentSchoolId === null ? 'Main School' : 'Branch'
                    })`
                  : 'Platform-Wide · All Schools & Branches'}
              </span>
            </div>
          </div>

          {/* Menu actions */}
          <div className="p-1.5 space-y-0.5">
            {isImpersonating && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  exitSuperAdminPreview();
                  setOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[#0023BC] transition-colors hover:bg-[#EEF2FF]"
              >
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                <span>Exit Preview · Return to Super Admin</span>
              </button>
            )}

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                resetDemoData();
                setOpen(false);
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#000000]"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span>Reset Demo Data</span>
            </button>
          </div>

          <div className="border-t border-slate-100 p-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" />
              <span>Log Out</span>
            </button>
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-3.5 py-2 rounded-b-xl">
            <IdentityLogo size="sm" />
            <span className="text-[11px] font-semibold text-slate-500">School &amp; HR</span>
          </div>
        </div>
      )}
    </div>
  );
}
