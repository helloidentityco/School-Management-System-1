'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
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
  getSchoolBranchAllowance,
  hasAnyAssociateBillingPermission,
  hasAssociatePermission,
  isDriverAllowedPath,
  isMainSchool,
} from '../../lib/types';
import { CampusLevelBadge } from '../ui/BrandMark';
import { IdentityLogo } from '../brand/IdentityLogo';
import { CampusSwitcher } from './CampusSwitcher';
import { KarachiClockBadge } from './KarachiClockBadge';
import { NotificationBell } from './NotificationBell';
import { UserProfileMenu } from './UserProfileMenu';
import { TrialStatusBanner } from './TrialStatusBanner';
import { SubscriptionPlansModal } from '../billing/SubscriptionPlansModal';
import { EduCoreAiAssistant } from '../ai/EduCoreAiAssistant';
import { OnboardingNextStepBar } from './OnboardingNextStepBar';
import { TenantLockoutScreen } from './TenantLockoutScreen';
import { AssociateAccessScreen } from './AssociateAccessScreen';

export function DashboardShell({ children }: { children?: React.ReactNode }) {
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
    isTenantLocked,
    tenantLockStatus,
    tenantPayments,
    sidebarCollapsed,
    setSidebarCollapsed,
    toast,
    dismissToast,
    resetDemoData,
  } = useTenant();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname() ?? '/dashboard';
  const normalizedPathname = pathname.replace(/\/+$/, '') || '/';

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
    { isDriver: isDriverSession }
  );
  const activeIsMain = isMainSchool(activeSchool);
  const isSubscriptionRoute =
    normalizedPathname === '/dashboard/subscription' ||
    normalizedPathname === '/dashboard/billing';
  const isPlatformBillingContext =
    pathname.startsWith('/dashboard/billing') ||
    pathname.startsWith('/dashboard/subscription') ||
    pathname.startsWith('/dashboard/schools');
  const showSubscriptionBanner = canViewSubscriptionBanner(activeRole, {
    isPlatformContext: isPlatformBillingContext,
  });
  const pendingSubscriptionPayment = tenantPayments.find(
    (p) => p.schoolId === activeSchool.id && p.status === 'Pending'
  );
  const isAssociateRouteDenied = (() => {
    if (activeRole !== 'ASSOCIATE_ADMIN') return false;
    if (isAssociateAccountDeactivated) return true;
    const req = getRoutePermissionRequirement(pathname);
    if (!req) return false;
    if (req === 'SUPER_ADMIN_ONLY') return true;
    if (req === 'BILLING_ANY') return !hasAnyAssociateBillingPermission(currentUser);
    return !hasAssociatePermission(currentUser, req);
  })();
  const isDriverRouteDenied = isDriverSession && !isDriverAllowedPath(pathname);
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
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  title={collapsed ? item.label : undefined}
                  className={`group flex min-h-[40px] items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors duration-150 ${
                    collapsed ? 'justify-center px-2' : ''
                  } ${
                    (
                      isExactOverview
                        ? normalizedPathname === item.href
                        : normalizedPathname === item.href ||
                          normalizedPathname.startsWith(`${item.href}/`)
                    )
                      ? 'border-l-4 border-[#B8F00F] bg-[#EEF2FF] font-bold text-[#000000]'
                      : 'font-medium text-slate-600 hover:bg-slate-100/80 hover:text-[#000000]'
                  }`}
                >
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                      (
                        isExactOverview
                          ? normalizedPathname === item.href
                          : normalizedPathname === item.href ||
                            normalizedPathname.startsWith(`${item.href}/`)
                      )
                        ? 'text-[#0023BC]'
                        : 'text-slate-400 group-hover:text-slate-600'
                    }`}
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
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
              <span className="font-semibold text-[#000000] truncate">Associate Admin</span>
              <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-blue-800">
                Modular
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              {currentUser?.associatePermissions?.length ?? 0} assigned module(s)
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
    <div className="min-h-screen overflow-x-clip bg-[#F4F6FC] text-[#000000] flex flex-col">
      {/* Top Unified SaaS Header */}
      <header className="print:hidden sticky top-0 z-30 flex h-14 sm:h-16 w-full max-w-full shrink-0 items-center justify-between gap-1 sm:gap-2 md:gap-3 border-b border-[#D4D8E8] bg-white px-2 sm:px-4 lg:px-5 2xl:px-6">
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
            href="/"
            className="shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0023BC]/30"
          >
            <span className="sm:hidden">
              <IdentityLogo size="mark" showProductTag={false} />
            </span>
            <span className="hidden sm:inline-flex">
              <IdentityLogo size="sm" showProductTag={false} />
            </span>
          </Link>

          <div className="hidden h-5 w-px shrink-0 bg-slate-200 sm:block" aria-hidden="true" />

          <div className="hidden min-w-0 sm:block">
            <CampusSwitcher />
          </div>
        </div>

        {/* Right: Active Context Indicator + Optional Register Link + Clock + Notifications + User Profile Menu */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2 md:gap-2.5">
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
              href="/register-school"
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
          className={`print:hidden hidden lg:flex flex-col shrink-0 border-r border-[#D4D8E8] bg-white transition-[width] duration-200 ${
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
              <div className="flex h-14 shrink-0 items-center justify-end border-b border-[#D4D8E8] px-4">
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
              activeRole !== 'STUDENT_PARENT' ? 'pb-24 sm:pb-8' : 'pb-8'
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
                blockedPath={pathname}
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
                    href="/dashboard"
                    className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-[#0023BC] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#001B91]"
                  >
                    Back to Driver Overview
                  </Link>
                </div>
              </div>
            ) : canAccessCurrentRoute ? (
              <React.Fragment
                key={`${pathname}-${activeRole}-${activeSchool.id}-${
                  activeRole === 'STUDENT_PARENT' ? currentStudent?.id ?? 'student' : 'all'
                }`}
              >
                {children}
              </React.Fragment>
            ) : (
              <TenantLockoutScreen
                lockStatus={tenantLockStatus}
                pendingPayment={pendingSubscriptionPayment}
              />
            )}
          </div>
        </main>
      </div>

      {/* Accessible Global Modals */}
      <SubscriptionPlansModal />

      {/* Non-blocking Guided Onboarding Next-Step Bar (SCHOOL_ADMIN only, hidden during lockout) */}
      {!isTenantLocked && activeRole === 'SCHOOL_ADMIN' && <OnboardingNextStepBar />}

      {/* Role-Scoped EduCore AI Assistant (Hidden for Student/Parent, Associate Admin, Driver, and during lockout) */}
      {!isTenantLocked &&
        !isDriverSession &&
        activeRole !== 'STUDENT_PARENT' &&
        activeRole !== 'ASSOCIATE_ADMIN' && <EduCoreAiAssistant />}
    </div>
  );
}
