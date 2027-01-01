import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Compass,
  GitBranch,
  Info,
  Lock,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { getNavigationForRole } from '../../lib/navigation';
import {
  canViewSubscriptionBanner,
  getRoutePermissionRequirement,
  getSchoolAssociateRouteRequirement,
  getSchoolBranchAllowance,
  hasAnyAssociateBillingPermission,
  hasAssociatePermission,
  hasSupportPermission,
  isDriverAllowedPath,
  isMainSchool,
} from '../../lib/types';
import { CampusLevelBadge } from '../ui/BrandMark';
import { ThemeToggleButton } from '../ui/ThemeToggleButton';
import { IdentityLogo } from '../brand/IdentityLogo';
import { EdutorentLogo } from '../brand/EdutorentLogo';
import { CampusSwitcher } from './CampusSwitcher';
import { KarachiClockBadge } from './KarachiClockBadge';
import { NotificationBell } from './NotificationBell';
import { UserProfileMenu } from './UserProfileMenu';
import { TrialStatusBanner } from './TrialStatusBanner';
import { SubscriptionPlansModal } from '../billing/SubscriptionPlansModal';
import { EduCoreAiAssistant } from '../ai/EduCoreAiAssistant';
import { SpotlightGuidedTour } from '../tour/SpotlightGuidedTour';
import { GuidedTourProvider, useGuidedTour } from '../../context/GuidedTourContext';
import { TenantLockoutScreen } from './TenantLockoutScreen';
import { AssociateAccessScreen } from './AssociateAccessScreen';

export function DashboardShell() {
  return (
    <GuidedTourProvider>
      <DashboardShellInner />
    </GuidedTourProvider>
  );
}

function DashboardShellInner() {
  const { isOpen: isTourOpen, canLaunchTour, startTour } = useGuidedTour();
  const {
    currentUser,
    currentStudent,
    schools,
    plans,
    activeSchool,
    parentSchool,
    activeRole,
    activeDisplayRoleLabel,
    isSuperAdminSession,
    isDriverSession,
    isAssociateAccountDeactivated,
    isSchoolAssociateDeactivated,
    hasCampusPermission,
    isTenantLocked,
    tenantLockStatus,
    tenantPayments,
    supportTickets,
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
  const navItems = getNavigationForRole(
    activeRole,
    activeSchool,
    currentUser?.associatePermissions,
    {
      isDriver: isDriverSession,
      campusPermissions: currentUser?.campusPermissions,
    }
  );
  const activeIsMain = isMainSchool(activeSchool);
  const openSupportCount =
    (activeRole === 'SUPER_ADMIN' || activeRole === 'ASSOCIATE_ADMIN') &&
    hasSupportPermission(currentUser)
      ? supportTickets.filter((t) => t.status === 'Open' || t.status === 'In Progress').length
      : 0;
  const isSubscriptionRoute =
    location.pathname === '/dashboard/subscription' ||
    location.pathname === '/dashboard/subscription/' ||
    location.pathname === '/dashboard/billing' ||
    location.pathname === '/dashboard/billing/';
  const isPlatformBillingContext =
    location.pathname.startsWith('/dashboard/billing') ||
    location.pathname.startsWith('/dashboard/subscription') ||
    location.pathname.startsWith('/dashboard/schools');
  const showSubscriptionBanner = canViewSubscriptionBanner(activeRole, {
    isPlatformContext: isPlatformBillingContext,
  });
  const pendingSubscriptionPayment = tenantPayments.find(
    (p) => p.schoolId === activeSchool.id && p.status === 'Pending'
  );
  const isAssociateRouteDenied = (() => {
    if (activeRole !== 'ASSOCIATE_ADMIN') return false;
    if (isAssociateAccountDeactivated) return true;
    const req = getRoutePermissionRequirement(location.pathname);
    if (!req) return false;
    if (req === 'SUPER_ADMIN_ONLY') return true;
    if (req === 'BILLING_ANY') return !hasAnyAssociateBillingPermission(currentUser);
    return !hasAssociatePermission(currentUser, req);
  })();
  const isSchoolAssociateRouteDenied = (() => {
    if (activeRole !== 'SCHOOL_ASSOCIATE_ADMIN') return false;
    if (isSchoolAssociateDeactivated) return true;
    const req = getSchoolAssociateRouteRequirement(location.pathname);
    if (!req) return false;
    if (req === 'SELF_ATTENDANCE_ALLOWED' || req === 'SELF_LEAVE_ALLOWED') return false;
    if (req === 'SUPER_ADMIN_ONLY' || req === 'PRINCIPAL_ONLY') return true;
    return !hasCampusPermission(req);
  })();
  const isDriverRouteDenied = isDriverSession && !isDriverAllowedPath(location.pathname);
  const canAccessCurrentRoute =
    !isTenantLocked || (activeRole === 'SCHOOL_ADMIN' && isSubscriptionRoute);
  const isPlatformRole = activeRole === 'SUPER_ADMIN' || activeRole === 'ASSOCIATE_ADMIN';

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
          const isAllowedSubscriptionLink =
            activeRole === 'SCHOOL_ADMIN' &&
            (item.href === '/dashboard/billing' || item.href === '/dashboard/subscription');
          const isItemLocked = isTenantLocked && !isAllowedSubscriptionLink;

          return (
            <div key={item.id}>
              {showSectionHeader && (
                <p className="mt-3 mb-1 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 first:mt-0">
                  {item.section}
                </p>
              )}
              {isItemLocked ? (
                <div
                  aria-disabled="true"
                  title={`${item.label} — Locked until subscription is renewed`}
                  className={`flex min-h-[40px] cursor-not-allowed select-none items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-400 opacity-55 ${
                    collapsed ? 'justify-center px-2' : 'justify-between'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <Icon className="h-[18px] w-[18px] shrink-0 text-slate-300" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </span>
                  {!collapsed && <Lock className="h-3.5 w-3.5 shrink-0 text-slate-400" />}
                </div>
              ) : (
                <NavLink
                  to={item.href}
                  end={isExactOverview}
                  onClick={onNavigate}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    `group flex min-h-[40px] items-center gap-3 rounded-xl px-3 py-2 text-sm transition-all duration-150 ${
                      collapsed ? 'justify-center px-2' : ''
                    } ${
                      isActive
                        ? 'border-l-[3px] border-[#2F5BFF] bg-[#EEF2FF] font-bold text-[#0B1E5B] dark:border-[#B4F73E] dark:bg-[#3366FF]/18 dark:text-[#F8FAFC] dark:shadow-[inset_0_0_0_1px_rgba(79,117,255,0.28)]'
                        : 'font-medium text-[#475569] hover:bg-[#EEF2FF]/70 hover:text-[#060B23] dark:text-[#A3B3D3] dark:hover:bg-[#0D1740] dark:hover:text-[#F8FAFC]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                          isActive
                            ? 'text-[#2F5BFF] dark:text-[#B4F73E]'
                            : 'text-slate-400 group-hover:text-[#0B1E5B] dark:text-[#6F82A8] dark:group-hover:text-[#B4F73E]'
                        }`}
                      />
                      {!collapsed && <span className="min-w-0 flex-1 truncate">{item.label}</span>}
                      {!collapsed && item.id === 'support' && openSupportCount > 0 && (
                        <span className="ml-auto shrink-0 rounded-full bg-[#B4F73E] px-2 py-0.5 text-[10px] font-bold text-[#04071A] tabular-nums">
                          {openSupportCount}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              )}
            </div>
          );
        })}
      </nav>
    );
  };

  const renderSidebarFooter = (collapsed: boolean) => (
    <div className="border-t border-[#D4D8E8] p-3">
      {!collapsed && (
        activeRole === 'ASSOCIATE_ADMIN' ? (
          <div className="mb-2.5 rounded-lg bg-slate-50 px-3 py-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[#000000] truncate">Platform Associate</span>
              <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-blue-800">
                Modular
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              {currentUser?.associatePermissions?.length ?? 0} assigned module(s)
            </p>
          </div>
        ) : activeRole === 'SCHOOL_ASSOCIATE_ADMIN' ? (
          <div className="mb-2.5 rounded-lg bg-slate-50 px-3 py-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[#000000] truncate">Campus Associate</span>
              <span className="rounded bg-[#B8F00F]/25 px-1.5 py-0.5 text-[10px] font-bold text-[#000000] dark:bg-[#B4F73E]/20 dark:text-[#B4F73E]">
                {currentUser?.campusPermissions?.length ?? 0} Mod
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500 truncate">
              {activeSchool.name} · {currentUser?.campusPermissions?.length ?? 0} assigned
            </p>
          </div>
        ) : (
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
                Level 1 Main School ·{' '}
                {getSchoolBranchAllowance(activeSchool, plans, schools).statusLabel}
              </p>
            )}
          </div>
        )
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
    <div className="min-h-screen overflow-x-clip bg-[#F4F7FC] text-[#060B23] dark:bg-transparent dark:text-[#F8FAFC] flex flex-col">
      {/* Top Unified Glassmorphic SaaS Header */}
      <header className="print:hidden sticky top-0 z-30 flex h-14 sm:h-16 w-full max-w-full shrink-0 items-center justify-between gap-1.5 sm:gap-2 border-b border-[#DCE4F2] bg-white/90 px-2 backdrop-blur-xl sm:px-4 lg:px-5 2xl:px-6 dark:border-[#4F75FF]/22 dark:bg-[#070D26]/86">
        {/* Left: Mobile Trigger + Brand + Campus Switcher */}
        <div className="flex min-w-0 items-center gap-1 sm:gap-2 md:gap-3">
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
              <EdutorentLogo size="mark" />
            </span>
            <span className="hidden sm:inline-flex">
              <EdutorentLogo size="sm" />
            </span>
          </Link>

          <div className="hidden h-5 w-px shrink-0 bg-slate-200 sm:block" aria-hidden="true" />

          <div className="hidden min-w-0 sm:block">
            <CampusSwitcher />
          </div>
        </div>

        {/* Right: Active Context Indicator + Optional Register Link + Clock + Theme + Notifications + User Profile Menu */}
        <div className="flex min-w-0 shrink-0 items-center gap-1 sm:gap-1.5 md:gap-2">
          {/* Active Context Indicator Pill on wide desktop */}
          <div
            title={
              isPlatformRole
                ? activeDisplayRoleLabel
                : `${activeSchool.name} (${activeIsMain ? 'Main School' : 'Branch'}) · ${activeDisplayRoleLabel}`
            }
            className="hidden 2xl:flex min-w-0 max-w-[160px] min-[1680px]:max-w-[220px] shrink-0 overflow-hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-600 whitespace-nowrap"
          >
            {!isPlatformRole && (
              <>
                <span className="min-w-0 truncate font-medium text-[#000000]">
                  {activeSchool.name}
                </span>
                <span className="shrink-0 text-slate-300" aria-hidden="true">
                  /
                </span>
              </>
            )}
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

          {canLaunchTour && (
            <button
              type="button"
              onClick={startTour}
              aria-label="Take Guided Tour"
              className="print:hidden inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] px-2.5 sm:px-3 text-xs font-semibold text-[#0023BC] transition hover:bg-[#E0E7FF] dark:border-[#B4F73E]/35 dark:bg-[#B4F73E]/12 dark:text-[#B4F73E] dark:hover:bg-[#B4F73E]/20 whitespace-nowrap cursor-pointer"
            >
              <Compass className="h-4 w-4 shrink-0" />
              <span className="hidden md:inline">Take Guided Tour</span>
            </button>
          )}

          <KarachiClockBadge />

          <ThemeToggleButton />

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
            {!isPlatformRole && (
              <>
                <span className="max-w-[140px] sm:max-w-[180px] truncate">{activeSchool.name}</span>
                <span className="shrink-0 text-slate-300" aria-hidden="true">
                  ·
                </span>
              </>
            )}
            <span className="shrink-0 whitespace-nowrap text-[#0023BC]">
              {activeDisplayRoleLabel}
            </span>
          </span>
        </div>
        {!isPlatformRole && (
          <span className="hidden sm:inline text-[11px] text-slate-500">
            {activeIsMain
              ? 'Level 1 Main School · Branch management enabled'
              : `Level 2 Branch of ${parentSchool?.name ?? 'Main School'} · Sub-branches disabled`}
          </span>
        )}
      </div>

      {/* Main Layout: Sidebar + Content Viewport */}
      <div className="flex flex-1 min-h-0">
        {/* Desktop Collapsible Sidebar */}
        <aside
          className={`print:hidden hidden lg:flex flex-col shrink-0 border-r border-[#DCE4F2] bg-white transition-[width] duration-200 dark:border-[#4F75FF]/22 dark:bg-[#070D26] ${
            sidebarCollapsed ? 'w-[72px]' : 'w-[256px]'
          }`}
        >
          {renderSidebarLinks(sidebarCollapsed)}
          {renderSidebarFooter(sidebarCollapsed)}
        </aside>

        {/* Mobile Slide-Over Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-[#04071A]/60 backdrop-blur-[2px] transition-opacity"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation menu"
              className="relative z-10 flex h-[100dvh] max-h-[100dvh] w-[280px] max-w-[85vw] flex-col bg-white shadow-xl dark:border-r dark:border-[#4F75FF]/25 dark:bg-[#070D26]"
            >
              <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#D4D8E8] px-4">
                <EdutorentLogo size="sm" />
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
        <main className="flex flex-1 flex-col min-w-0">
          <div
            className={`mx-auto w-full flex-1 max-w-[1280px] px-3 pt-4 sm:px-6 sm:pt-6 lg:px-8 pb-8`}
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

            {isTenantLocked && canAccessCurrentRoute && (
              <div
                role="status"
                aria-live="polite"
                className={`print:hidden mb-6 flex items-start gap-3 rounded-xl border px-4 py-3.5 text-xs ${
                  pendingSubscriptionPayment
                    ? 'border-[#C7D2FE] bg-[#EEF2FF] text-[#0F172A]'
                    : 'border-rose-200 bg-rose-50 text-rose-900'
                }`}
              >
                {pendingSubscriptionPayment ? (
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#0023BC]" />
                ) : (
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                )}
                <div className="min-w-0">
                  <p className="font-bold">
                    {pendingSubscriptionPayment
                      ? 'Payment Pending Approval'
                      : `${tenantLockStatus.statusLabel} — Operational Modules Locked`}
                  </p>
                  <p className="mt-0.5 leading-relaxed opacity-90">
                    {pendingSubscriptionPayment
                      ? 'Your payment receipt has been submitted and is awaiting Super Admin verification. Operational modules remain locked until approved.'
                      : 'Select a subscription plan and submit payment with a mandatory receipt upload below. Operational modules will unlock automatically after Super Admin approval.'}
                  </p>
                </div>
              </div>
            )}

            {activeRole === 'ASSOCIATE_ADMIN' && isAssociateAccountDeactivated ? (
              <AssociateAccessScreen mode="ACCOUNT_DEACTIVATED" />
            ) : activeRole === 'ASSOCIATE_ADMIN' && isAssociateRouteDenied ? (
              <AssociateAccessScreen
                mode="ACCESS_DENIED"
                blockedPath={location.pathname}
              />
            ) : activeRole === 'SCHOOL_ASSOCIATE_ADMIN' && isSchoolAssociateDeactivated ? (
              <AssociateAccessScreen mode="ACCOUNT_DEACTIVATED" scope="CAMPUS" />
            ) : activeRole === 'SCHOOL_ASSOCIATE_ADMIN' && isSchoolAssociateRouteDenied ? (
              <AssociateAccessScreen
                mode="ACCESS_DENIED"
                scope="CAMPUS"
                blockedPath={location.pathname}
              />
            ) : isDriverRouteDenied ? (
              <div className="mx-auto max-w-xl rounded-xl border border-[#D4D8E8] bg-white p-8 text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-700">
                  <Lock className="h-6 w-6" />
                </div>
                <h1 className="font-display text-lg font-bold text-[#000000]">
                  Access Denied
                </h1>
                <p className="mt-2 text-sm text-slate-600">
                  Driver accounts only have access to Transport &amp; Drivers, Employee
                  Attendance, Leave Requests, and the Yearly Calendar. Academic and
                  administrative modules are restricted.
                </p>
                <div className="mt-5 flex justify-center">
                  <Link
                    to="/dashboard"
                    className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-[#0023BC] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#001B91]"
                  >
                    Back to Driver Overview
                  </Link>
                </div>
              </div>
            ) : canAccessCurrentRoute ? (
              <Outlet
                key={`${location.pathname}-${activeRole}-${activeSchool.id}-${
                  activeRole === 'STUDENT_PARENT' ? currentStudent?.id ?? 'student' : 'all'
                }`}
              />
            ) : (
              <TenantLockoutScreen
                lockStatus={tenantLockStatus}
                pendingPayment={pendingSubscriptionPayment}
              />
            )}
          </div>

          {/* Authenticated Workspace Footer (hidden on A4 printouts) */}
          <footer
            className={`print:hidden border-t border-[#DCE4F2] bg-white/80 dark:border-[#4F75FF]/18 dark:bg-[#060C24]/80 ${
              !isTenantLocked && !isDriverSession && activeRole !== 'ASSOCIATE_ADMIN'
                ? 'pb-20 sm:pb-0'
                : ''
            }`}
          >
            <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-start gap-2.5 px-3 py-4 text-xs text-[#64748B] sm:px-6 lg:px-8 dark:text-[#889BC2]">
              <span className="text-xs font-medium text-slate-600 dark:text-[#A3B3D3]">
                Powered by :
              </span>
              <IdentityLogo size="mark" showProductTag={false} />
              <span>© 2026 Identity. Multi-Tenant Campus Management Platform.</span>
            </div>
          </footer>
        </main>
      </div>

      {/* Accessible Global Modals */}
      <SubscriptionPlansModal />

      {/* Interactive Spotlight Guided Tour (SCHOOL_ADMIN only, hidden during lockout) */}
      <SpotlightGuidedTour />

      {/* Role-Scoped Identity AI Assistant (Hidden for Platform Associate Admin, Driver, during lockout, and while tour dock is active) */}
      {!isTenantLocked &&
        !isDriverSession &&
        activeRole !== 'ASSOCIATE_ADMIN' &&
        !isTourOpen && <EduCoreAiAssistant />}
    </div>
  );
}
