import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  GitBranch,
  Info,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { getNavigationForRole } from '../../lib/navigation';
import { canViewSubscriptionBanner, isMainSchool } from '../../lib/types';
import { CampusLevelBadge } from '../ui/BrandMark';
import { IdentityLogo } from '../brand/IdentityLogo';
import { CampusSwitcher } from './CampusSwitcher';
import { RoleSwitcher } from './RoleSwitcher';
import { KarachiClockBadge } from './KarachiClockBadge';
import { NotificationBell } from './NotificationBell';
import { UserProfileMenu } from './UserProfileMenu';
import { TrialStatusBanner } from './TrialStatusBanner';
import { SubscriptionPlansModal } from '../billing/SubscriptionPlansModal';
import { EduCoreAiAssistant } from '../ai/EduCoreAiAssistant';

export function DashboardShell() {
  const {
    currentStudent,
    activeSchool,
    parentSchool,
    activeRole,
    activeDisplayRoleLabel,
    isSuperAdminSession,
    sidebarCollapsed,
    setSidebarCollapsed,
    toast,
    dismissToast,
    resetDemoData,
  } = useTenant();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [mobileMenuOpen]);
  const navItems = getNavigationForRole(activeRole, activeSchool);
  const activeIsMain = isMainSchool(activeSchool);
  const isPlatformBillingContext =
    location.pathname.startsWith('/dashboard/billing') ||
    location.pathname.startsWith('/dashboard/subscription') ||
    location.pathname.startsWith('/dashboard/schools');
  const showSubscriptionBanner = canViewSubscriptionBanner(activeRole, {
    isPlatformContext: isPlatformBillingContext,
  });

  const renderSidebarLinks = (collapsed: boolean, onNavigate?: () => void) => {
    let lastSection: string | undefined;
    return (
      <nav aria-label="Dashboard navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isExactOverview = item.href === '/dashboard';
          const showSectionHeader =
            !collapsed && item.section && item.section !== lastSection;
          lastSection = item.section;

          return (
            <div key={item.id}>
              {showSectionHeader && (
                <p className="mt-3 mb-1 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 first:mt-0">
                  {item.section}
                </p>
              )}
              <NavLink
                to={item.href}
                end={isExactOverview}
                onClick={onNavigate}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `group flex min-h-[40px] items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors duration-150 ${
                    collapsed ? 'justify-center px-2' : ''
                  } ${
                    isActive
                      ? 'border-l-4 border-[#B8F00F] bg-[#EEF2FF] font-bold text-[#000000]'
                      : 'font-medium text-slate-600 hover:bg-slate-100/80 hover:text-[#000000]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                        isActive ? 'text-[#0023BC]' : 'text-slate-400 group-hover:text-slate-600'
                      }`}
                    />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </>
                )}
              </NavLink>
            </div>
          );
        })}
      </nav>
    );
  };

  const renderSidebarFooter = (collapsed: boolean) => (
    <div className="border-t border-[#D4D8E8] p-3">
      {!collapsed && (
        <div className="mb-2.5 rounded-lg bg-slate-50 px-3 py-2.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-[#000000] truncate">{activeSchool.name}</span>
            <CampusLevelBadge isMain={activeIsMain} />
          </div>
          {parentSchool ? (
            <p className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500">
              <GitBranch className="h-3 w-3 shrink-0 text-slate-400" />
              <span className="truncate">Branch of {parentSchool.name}</span>
            </p>
          ) : (
            <p className="mt-1 text-[11px] text-slate-500">
              Level 1 Main School · Branches allowed
            </p>
          )}
        </div>
      )}

      <div
        className={`flex items-center ${
          collapsed ? 'flex-col justify-center' : 'justify-between'
        } gap-2`}
      >
        <button
          type="button"
          onClick={resetDemoData}
          title="Reset Demo Data"
          aria-label="Reset Demo Data"
          className={`inline-flex items-center justify-center gap-1.5 rounded-md text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#000000] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0023BC]/35 ${
            collapsed ? 'h-8 w-8' : 'px-2.5 py-1.5'
          }`}
        >
          <RotateCcw className="h-3.5 w-3.5 shrink-0" />
          {!collapsed && <span>Reset Demo Data</span>}
        </button>

        <button
          type="button"
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden lg:inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#000000] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0023BC]/35"
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F4F6FC] text-[#000000] flex flex-col">
      {/* Top Unified SaaS Header */}
      <header className="print:hidden sticky top-0 z-30 flex h-14 sm:h-16 shrink-0 items-center justify-between gap-1.5 sm:gap-2 md:gap-3 border-b border-[#D4D8E8] bg-white px-2.5 sm:px-4 lg:px-5 2xl:px-6">
        {/* Left: Mobile Trigger + Brand + Campus Switcher */}
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2 md:gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="inline-flex h-10 w-10 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-lg border border-[#D4D8E8] text-slate-600 transition-colors hover:bg-slate-50 lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          <Link
            to="/"
            className="shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0023BC]/30"
          >
            <span className="sm:hidden">
              <IdentityLogo size="mark" showProductTag={false} />
            </span>
            <span className="hidden sm:inline-flex">
              <IdentityLogo size="sm" showProductTag />
            </span>
          </Link>

          <div className="hidden h-5 w-px shrink-0 bg-slate-200 sm:block" aria-hidden="true" />

          <div className="hidden min-w-0 sm:block">
            <CampusSwitcher />
          </div>
        </div>

        {/* Right: Super Admin Role Preview Switcher + Optional Register Link + User Profile Menu */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 md:gap-2.5">
          <RoleSwitcher />

          {/* Active Context Indicator Pill on wide desktop */}
          <div
            title={`${activeSchool.name} (${activeIsMain ? 'Main School' : 'Branch'}) · ${activeDisplayRoleLabel}`}
            className="hidden 2xl:flex min-w-0 max-w-[160px] min-[1680px]:max-w-[220px] shrink-0 overflow-hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-600 whitespace-nowrap"
          >
            <span className="min-w-0 truncate font-medium text-[#000000]">
              {activeSchool.name}
            </span>
            <span className="shrink-0 text-slate-300" aria-hidden="true">
              /
            </span>
            <span className="shrink-0 whitespace-nowrap font-medium text-[#0023BC]">
              {activeDisplayRoleLabel}
            </span>
          </div>

          {isSuperAdminSession && (
            <Link
              to="/register-school"
              className="hidden sm:inline-flex h-9 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-lg bg-[#B8F00F] px-3 text-xs font-bold text-[#000000] shadow-xs transition-colors hover:bg-[#A6DB09] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0023BC]/35"
            >
              <Plus className="h-3.5 w-3.5 shrink-0" />
              <span>Register School</span>
            </Link>
          )}

          <KarachiClockBadge />

          <NotificationBell />

          <UserProfileMenu />
        </div>
      </header>

      {/* Top Live Trial Countdown & Subscription Status Banner (RBAC-scoped) */}
      {showSubscriptionBanner && (
        <TrialStatusBanner isPlatformContext={isPlatformBillingContext} />
      )}

      {/* Compact Context Bar on < 2xl viewports so Campus Switcher (on xs) and Active Context Pill are always visible */}
      <div className="print:hidden flex flex-wrap items-center justify-between gap-2 border-b border-[#D4D8E8] bg-white/80 px-3 py-2 text-xs backdrop-blur-xs 2xl:hidden sm:px-4 lg:px-6">
        <div className="flex min-w-0 max-w-full items-center gap-2 sm:hidden">
          <CampusSwitcher />
        </div>
        <div className="flex min-w-0 max-w-full items-center gap-1.5 text-slate-600">
          <span className="hidden xs:inline text-slate-400">Active context:</span>
          <span className="inline-flex min-w-0 max-w-full items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-medium text-[#000000]">
            <span className="max-w-[140px] sm:max-w-[180px] truncate">{activeSchool.name}</span>
            <span className="shrink-0 text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="shrink-0 whitespace-nowrap text-[#0023BC]">
              {activeDisplayRoleLabel}
            </span>
          </span>
        </div>
        <span className="hidden sm:inline text-[11px] text-slate-500">
          {activeIsMain
            ? 'Level 1 Main School · Branch management enabled'
            : `Level 2 Branch of ${parentSchool?.name ?? 'Main School'} · Sub-branches disabled`}
        </span>
      </div>

      {/* Main Layout: Sidebar + Content Viewport */}
      <div className="flex flex-1 min-h-0">
        {/* Desktop Collapsible Sidebar */}
        <aside
          className={`print:hidden hidden lg:flex flex-col shrink-0 border-r border-[#D4D8E8] bg-white transition-[width] duration-200 ${
            sidebarCollapsed ? 'w-[72px]' : 'w-[256px]'
          }`}
        >
          <div
            className={`flex h-14 shrink-0 items-center border-b border-slate-100 ${
              sidebarCollapsed ? 'justify-center px-2' : 'px-4'
            }`}
          >
            <Link
              to="/dashboard"
              className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0023BC]/30"
            >
              <IdentityLogo
                size={sidebarCollapsed ? 'mark' : 'md'}
                showProductTag={!sidebarCollapsed}
              />
            </Link>
          </div>
          {renderSidebarLinks(sidebarCollapsed)}
          {renderSidebarFooter(sidebarCollapsed)}
        </aside>

        {/* Mobile Slide-Over Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-[#000000]/45 backdrop-blur-[1px] transition-opacity"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation menu"
              className="relative z-10 flex h-[100dvh] max-h-[100dvh] w-[280px] max-w-[85vw] flex-col bg-white shadow-xl"
            >
              <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#D4D8E8] px-4">
                <IdentityLogo size="sm" showProductTag />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {renderSidebarLinks(false, () => setMobileMenuOpen(false))}
              {renderSidebarFooter(false)}
            </div>
          </div>
        )}

        {/* Main Content Viewport */}
        <main className="flex-1 min-w-0">
          <div
            className={`mx-auto max-w-[1280px] px-3 pt-4 sm:px-6 sm:pt-6 lg:px-8 ${
              activeRole !== 'STUDENT_PARENT' ? 'pb-20 sm:pb-16' : 'pb-6'
            }`}
          >
            {/* Success / Info / Warning Toast Banner */}
            {toast && (
              <div
                role="status"
                aria-live="polite"
                className={`print:hidden mb-6 flex items-start justify-between gap-3 rounded-xl border px-4 py-3.5 text-sm ${
                  toast.variant === 'success'
                    ? 'border-emerald-200 bg-emerald-50/90 text-emerald-950'
                    : toast.variant === 'warning'
                    ? 'border-amber-200 bg-amber-50/90 text-amber-950'
                    : 'border-[#C7D2FE] bg-[#EEF2FF]/90 text-[#000000]'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {toast.variant === 'success' ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  ) : toast.variant === 'warning' ? (
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  ) : (
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0023BC]" />
                  )}
                  <div>
                    <p className="font-semibold">{toast.title}</p>
                    <p className="mt-0.5 text-xs opacity-90">{toast.description}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={dismissToast}
                  aria-label="Dismiss notification"
                  className="rounded-md p-1 opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0023BC]/35"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            <Outlet
              key={`${location.pathname}-${activeRole}-${activeSchool.id}-${
                activeRole === 'STUDENT_PARENT' ? currentStudent?.id ?? 'student' : 'all'
              }`}
            />
          </div>
        </main>
      </div>

      {/* Accessible Global Modals */}
      <SubscriptionPlansModal />

      {/* Role-Scoped EduCore AI Assistant (Hidden for Student/Parent portal) */}
      {activeRole !== 'STUDENT_PARENT' && <EduCoreAiAssistant />}
    </div>
  );
}
