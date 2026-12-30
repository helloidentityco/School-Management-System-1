import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { TenantProvider, useTenant } from './context/TenantContext';
import { DashboardShell } from './components/dashboard/DashboardShell';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterSchoolPage } from './pages/RegisterSchoolPage';
import { DashboardOverviewPage } from './pages/DashboardOverviewPage';
import { SchoolsManagementPage } from './pages/SchoolsManagementPage';
import { BillingPage } from './pages/BillingPage';
import { HrDirectoryPage } from './pages/HrDirectoryPage';
import { EmployeeAttendancePage } from './pages/EmployeeAttendancePage';
import { StudentAttendancePage } from './pages/StudentAttendancePage';
import { LeavesManagementPage } from './pages/LeavesManagementPage';
import { MarksPage } from './pages/MarksPage';
import { HomeworkPage } from './pages/HomeworkPage';
import { CalendarPage } from './pages/CalendarPage';
import { LessonPlansPage } from './pages/LessonPlansPage';
import { StudentsDirectoryPage } from './pages/StudentsDirectoryPage';
import { TransportPage } from './pages/TransportPage';
import { FeeSlipsPage } from './pages/FeeSlipsPage';
import { PayrollPage } from './pages/PayrollPage';
import { ClassesSectionsPage } from './pages/ClassesSectionsPage';
import { AssociateAdminsPage } from './pages/AssociateAdminsPage';

import {
  AssociatePermissionKey,
  canViewFinancials,
  hasAnyAssociateBillingPermission,
} from './lib/types';

function ProtectedDashboardRoute() {
  const { currentUser } = useTenant();
  const location = useLocation();

  if (!currentUser) {
    return (
      <Navigate
        to="/login"
        state={{ from: `${location.pathname}${location.search}` }}
        replace
      />
    );
  }

  return <DashboardShell />;
}

function PrincipalFinancialRoute({
  children,
  associatePermission,
  allowAnyBilling,
}: {
  children: React.ReactNode;
  associatePermission?: AssociatePermissionKey;
  allowAnyBilling?: boolean;
}) {
  const { activeRole, currentUser, hasPermission } = useTenant();

  if (canViewFinancials(activeRole)) {
    return <>{children}</>;
  }
  if (activeRole === 'ASSOCIATE_ADMIN') {
    if (allowAnyBilling && hasAnyAssociateBillingPermission(currentUser)) {
      return <>{children}</>;
    }
    if (associatePermission && hasPermission(associatePermission)) {
      return <>{children}</>;
    }
    // Let DashboardShell render the clean Access Denied screen instead of silently redirecting.
    return <>{children}</>;
  }

  return <Navigate to="/dashboard" replace />;
}

export default function App() {
  return (
    <TenantProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register-school" element={<RegisterSchoolPage />} />

          <Route path="/dashboard" element={<ProtectedDashboardRoute />}>
            <Route index element={<DashboardOverviewPage />} />
            <Route path="schools" element={<SchoolsManagementPage />} />
            <Route path="associate-admins" element={<AssociateAdminsPage />} />
            <Route
              path="billing"
              element={
                <PrincipalFinancialRoute allowAnyBilling>
                  <BillingPage />
                </PrincipalFinancialRoute>
              }
            />
            <Route
              path="subscription"
              element={
                <PrincipalFinancialRoute allowAnyBilling>
                  <BillingPage />
                </PrincipalFinancialRoute>
              }
            />
            <Route path="hr" element={<HrDirectoryPage />} />
            <Route path="students" element={<StudentsDirectoryPage />} />
            <Route path="classes" element={<ClassesSectionsPage />} />
            <Route path="attendance/students" element={<StudentAttendancePage />} />
            <Route path="attendance/employees" element={<EmployeeAttendancePage />} />
            <Route path="leaves" element={<LeavesManagementPage />} />
            <Route path="marks" element={<MarksPage />} />
            <Route path="homework" element={<HomeworkPage />} />
            <Route path="calendar" element={<CalendarPage />} />
            <Route path="lesson-plans" element={<LessonPlansPage />} />
            <Route path="transport" element={<TransportPage />} />
            <Route
              path="fee-slips"
              element={
                <PrincipalFinancialRoute associatePermission="fee_slips">
                  <FeeSlipsPage />
                </PrincipalFinancialRoute>
              }
            />
            <Route
              path="fees"
              element={
                <PrincipalFinancialRoute associatePermission="fee_slips">
                  <FeeSlipsPage />
                </PrincipalFinancialRoute>
              }
            />
            <Route
              path="payroll"
              element={
                <PrincipalFinancialRoute associatePermission="payroll">
                  <PayrollPage />
                </PrincipalFinancialRoute>
              }
            />
            <Route
              path="salaries"
              element={
                <PrincipalFinancialRoute associatePermission="payroll">
                  <PayrollPage />
                </PrincipalFinancialRoute>
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </TenantProvider>
  );
}
