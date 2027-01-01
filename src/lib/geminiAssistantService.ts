import {
  AiAssistantContextSnapshot,
  AiAssistantResponse,
  buildBranchNetworkOverview,
  buildSubscriptionOverview,
  buildSupportSummary,
  checkPreLlmPolicyBlock,
  generateEduCoreAiResponse,
  getSuggestedPromptsForRole,
} from './aiAssistantEngine';
import {
  SchoolAssociateModuleKey,
  calculateFeeSlipTotals,
  canViewFinancials as roleCanViewFinancials,
  computePayslipNetPayable,
  formatIsoDateReadable,
  getTodayIsoDate,
  isStudentAssignedToTeacher,
  normalizeClassLabel,
  normalizeDriverTransportType,
  normalizeSectionName,
  normalizeStaffRoleName,
} from './types';

export interface AssistantHistoryTurn {
  role: 'user' | 'assistant';
  text: string;
}

export type AiResponseSource = 'gemini' | 'local-fallback' | 'policy-block';

export type VoiceLanguagePreference = 'auto' | 'en' | 'ur';

export interface VoiceAudioInput {
  base64Data: string;
  mimeType: string;
  preferredLanguage?: VoiceLanguagePreference;
  browserTranscript?: string;
}

export interface GeminiAssistantResult extends AiAssistantResponse {
  source: AiResponseSource;
  fallbackReason?: 'missing_key' | 'offline_or_error';
  model?: string;
  diagnostic?: string;
  transcript?: string;
}

export interface GeminiStatusResult {
  configured: boolean;
  model: string;
  status: 'gemini' | 'key-missing' | 'api-fallback';
  diagnostic?: string;
}

function sanitizeDiagnostic(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const cleaned = raw
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, '[REDACTED]')
    .replace(/(?:api[_-]?key|key|token)=[^\s&]+/gi, '$1=[REDACTED]')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned ? cleaned.slice(0, 140) : undefined;
}

export async function fetchGeminiStatus(): Promise<GeminiStatusResult> {
  try {
    const res = await fetch('/api/ai/status', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      return {
        configured: false,
        model: 'gemini-2.5-flash',
        status: 'api-fallback',
        diagnostic: `Status endpoint returned HTTP ${res.status}`,
      };
    }
    const data = await res.json();
    const model = typeof data?.model === 'string' && data.model.trim() ? data.model : 'gemini-2.5-flash';
    if (data?.configured === true) {
      return {
        configured: true,
        model,
        status: 'gemini',
      };
    }
    return {
      configured: false,
      model,
      status: 'key-missing',
      diagnostic: 'Server AI API key is not configured',
    };
  } catch {
    return {
      configured: false,
      model: 'gemini-2.5-flash',
      status: 'api-fallback',
      diagnostic: 'AI status endpoint unreachable',
    };
  }
}

function sanitizeClientText(text: string): string {
  return text
    .replace(/\bEDUCORE\b/gi, 'Identity')
    .replace(/\$(\s?\d[\d,]*(?:\.\d+)?)/g, 'PKR $1')
    .trim();
}

/**
 * Strictly scopes the JSON context payload BEFORE sending it to the server / Gemini.
 * Zero unauthorized modules, zero cross-tenant records, and zero financial/admin/peer data
 * are ever serialized for restricted roles.
 */
export function buildRoleScopedContextPayload(
  snapshot: AiAssistantContextSnapshot
): Record<string, unknown> {
  const today = getTodayIsoDate();
  const schoolId = snapshot.schoolId;

  // 1. STRICT STUDENT_PARENT 4-MODULE ALLOWLIST (ZERO financial, staff, transport, or peer data)
  if (snapshot.activeRole === 'STUDENT_PARENT') {
    const stu = snapshot.currentStudent ?? null;
    const stuSchoolId = stu?.schoolId || schoolId;
    const stuClassNorm = normalizeClassLabel(stu?.className || '');
    const stuSecNorm = normalizeSectionName(stu?.section || '').toLowerCase();

    const myAttendance = stu
      ? (snapshot.studentAttendance ?? [])
          .filter((r) => (!stuSchoolId || r.schoolId === stuSchoolId) && r.studentId === stu.id)
          .sort((a, b) => b.date.localeCompare(a.date))
      : [];

    const presentCount = myAttendance.filter((r) => r.status === 'Present').length;
    const lateCount = myAttendance.filter((r) => r.status === 'Late').length;
    const absentCount = myAttendance.filter((r) => r.status === 'Absent').length;
    const leaveCount = myAttendance.filter((r) => r.status === 'Leave').length;

    const myHomework = stu
      ? (snapshot.homework ?? [])
          .filter((hw) => {
            if (stuSchoolId && hw.schoolId !== stuSchoolId) return false;
            if (normalizeClassLabel(hw.className) !== stuClassNorm) return false;
            const hwSec = normalizeSectionName(hw.section).toLowerCase();
            return !hwSec || hwSec === 'all' || hwSec === stuSecNorm;
          })
          .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
          .slice(0, 15)
          .map((hw) => ({
            subject: hw.subject,
            title: hw.title,
            dueDate: formatIsoDateReadable(hw.dueDate),
            status:
              Array.isArray(hw.completedStudentIds) && hw.completedStudentIds.includes(stu.id)
                ? 'Completed'
                : hw.dueDate < today
                ? 'Past Due'
                : 'Pending',
            instructions: (hw.instructions ?? '').slice(0, 140),
          }))
      : [];

    const myPublishedMarks = stu
      ? (snapshot.marks ?? [])
          .filter(
            (m) =>
              (!stuSchoolId || m.schoolId === stuSchoolId) &&
              m.studentId === stu.id &&
              m.status === 'Published'
          )
          .slice(0, 25)
          .map((m) => ({
            examName: m.examName,
            subject: m.subject,
            obtainedMarks: m.obtainedMarks,
            totalMarks: m.totalMarks,
          }))
      : [];

    const upcomingCalendarEvents = (snapshot.calendarEvents ?? [])
      .filter((ev) => (!stuSchoolId || ev.schoolId === stuSchoolId) && ev.endDate >= today)
      .sort((a, b) => a.startDate.localeCompare(b.startDate))
      .slice(0, 10)
      .map((ev) => ({
        title: ev.title,
        category: ev.category,
        startDate: formatIsoDateReadable(ev.startDate),
        endDate: formatIsoDateReadable(ev.endDate),
      }));

    return {
      schoolName: snapshot.schoolName,
      today: formatIsoDateReadable(today),
      studentProfile: stu
        ? {
            name: stu.name,
            className: stu.className,
            section: stu.section,
            admissionNo: stu.admissionNo,
          }
        : null,
      myAttendance: {
        totalDays: myAttendance.length,
        present: presentCount,
        late: lateCount,
        absent: absentCount,
        leave: leaveCount,
        ratePercent:
          myAttendance.length > 0
            ? Math.round(((presentCount + lateCount) / myAttendance.length) * 100)
            : null,
        recentDates: myAttendance.slice(0, 8).map((r) => ({
          date: formatIsoDateReadable(r.date),
          status: r.status,
          remarks: r.remarks ?? undefined,
        })),
      },
      myHomework,
      myPublishedMarks,
      upcomingCalendarEvents,
    };
  }

  // 2. Non-Student Roles — determine explicit allowed modules and financial gate
  const isCampusAssociate = snapshot.activeRole === 'SCHOOL_ASSOCIATE_ADMIN';
  const isTeacher = snapshot.activeRole === 'TEACHER';
  const allowFinancial =
    roleCanViewFinancials(snapshot.activeRole) &&
    (snapshot.canViewFinancials === undefined ? true : Boolean(snapshot.canViewFinancials));

  const allowedSet = new Set<SchoolAssociateModuleKey>(
    Array.isArray(snapshot.allowedCampusModules) ? snapshot.allowedCampusModules : []
  );

  const canMod = (key: SchoolAssociateModuleKey): boolean => {
    if (isTeacher) {
      return key === 'classes' || key === 'attendance' || key === 'academics' || key === 'calendar' || key === 'students';
    }
    if (!isCampusAssociate) return true;
    return allowedSet.has(key);
  };

  const allowFeeDetails = allowFinancial || (isCampusAssociate && allowedSet.has('fees'));
  const allowPayrollDetails = allowFinancial || (isCampusAssociate && allowedSet.has('payroll'));

  const isRootMainPrincipal =
    snapshot.activeRole === 'SUPER_ADMIN' ||
    (snapshot.activeRole === 'SCHOOL_ADMIN' && !snapshot.activeSchool?.parentSchoolId);

  const schoolNameById = new Map<string, string>();
  if (snapshot.activeSchool?.id && snapshot.activeSchool.name) {
    schoolNameById.set(snapshot.activeSchool.id, snapshot.activeSchool.name);
  } else if (schoolId && snapshot.schoolName) {
    schoolNameById.set(schoolId, snapshot.schoolName);
  }
  if (isRootMainPrincipal && Array.isArray(snapshot.schools)) {
    for (const s of snapshot.schools) {
      if (s?.id && s?.name) {
        schoolNameById.set(s.id, s.name);
      }
    }
  }
  const resolveCampusName = (sid?: string): string =>
    (sid && schoolNameById.get(sid)) || snapshot.schoolName || 'Active Campus';

  const extractOptionalDriverMeta = (d: object, keys: string[]): string | undefined => {
    const rec = d as Record<string, unknown>;
    for (const key of keys) {
      const val = rec[key];
      if (typeof val === 'string' && val.trim()) return val.trim();
    }
    return undefined;
  };

  const payload: Record<string, unknown> = {
    schoolName: snapshot.schoolName,
    schoolCity: snapshot.schoolCity,
    today: formatIsoDateReadable(today),
    role: snapshot.activeDisplayRoleLabel || snapshot.activeRole,
  };

  if (canMod('students')) {
    const rawStudents =
      isRootMainPrincipal && Array.isArray(snapshot.allStudents) && snapshot.allStudents.length > 0
        ? snapshot.allStudents
        : snapshot.students ?? [];
    const scopedStudents = isTeacher
      ? rawStudents.filter((s) => isStudentAssignedToTeacher(s, snapshot.currentStaffMember ?? null))
      : rawStudents;
    const activeCampusStudents = isRootMainPrincipal
      ? scopedStudents.filter((s) => !schoolId || s.schoolId === schoolId)
      : scopedStudents;
    const byClass: Record<string, number> = {};
    for (const s of activeCampusStudents) {
      const cls = normalizeClassLabel(s.className);
      byClass[cls] = (byClass[cls] ?? 0) + 1;
    }

    const driverPool =
      isRootMainPrincipal && Array.isArray(snapshot.allDrivers) && snapshot.allDrivers.length > 0
        ? snapshot.allDrivers
        : snapshot.drivers ?? [];
    const driverById = new Map(driverPool.map((d) => [d.id, d]));

    const stuAttPool =
      isRootMainPrincipal &&
      Array.isArray(snapshot.allStudentAttendance) &&
      snapshot.allStudentAttendance.length > 0
        ? snapshot.allStudentAttendance
        : snapshot.studentAttendance ?? [];
    const stuAttById = new Map<string, { present: number; absent: number; late: number; leave: number }>();
    for (const rec of stuAttPool) {
      const agg = stuAttById.get(rec.studentId) ?? { present: 0, absent: 0, late: 0, leave: 0 };
      if (rec.status === 'Present') agg.present += 1;
      else if (rec.status === 'Absent') agg.absent += 1;
      else if (rec.status === 'Late') agg.late += 1;
      else if (rec.status === 'Leave') agg.leave += 1;
      stuAttById.set(rec.studentId, agg);
    }

    const feePool =
      isRootMainPrincipal && Array.isArray(snapshot.allFeeSlips) && snapshot.allFeeSlips.length > 0
        ? snapshot.allFeeSlips
        : snapshot.feeSlips ?? [];
    const feeByStudentId = new Map<
      string,
      { totalVouchers: number; paidPkr: number; pendingDuesPkr: number }
    >();
    if (allowFeeDetails && !isTeacher) {
      for (const slip of feePool) {
        const key = slip.studentId || '';
        if (!key) continue;
        const totals = calculateFeeSlipTotals({
          tuitionFee: slip.tuitionFee ?? 0,
          transportFee: slip.transportFee ?? 0,
          otherCharges: slip.otherCharges ?? 0,
          discount: slip.discount ?? 0,
          paidAmount: slip.paidAmount ?? 0,
        });
        const agg = feeByStudentId.get(key) ?? { totalVouchers: 0, paidPkr: 0, pendingDuesPkr: 0 };
        agg.totalVouchers += 1;
        agg.paidPkr += totals.paidAmount;
        agg.pendingDuesPkr += totals.balanceDue;
        feeByStudentId.set(key, agg);
      }
    }

    const studentDirectory = scopedStudents.slice(0, isRootMainPrincipal ? 250 : 100).map((s) => {
      const att = stuAttById.get(s.id);
      const assignedDriver = s.assignedDriverId ? driverById.get(s.assignedDriverId) : undefined;
      const base: Record<string, unknown> = {
        admissionNo: s.admissionNo,
        name: s.name,
        gender: s.gender || undefined,
        className: normalizeClassLabel(s.className),
        section: s.section,
        fatherName: s.fatherName || s.parentName || undefined,
        contactPhone: s.contactPhone || s.phone || undefined,
        status: s.status || 'Active',
        schoolId: s.schoolId || schoolId,
        campusName: resolveCampusName(s.schoolId || schoolId),
        ...(att ? { attendanceSummary: att } : {}),
      };

      if (!isTeacher) {
        if (s.motherName) base.motherName = s.motherName;
        if (s.guardianName) base.guardianName = s.guardianName;
        if (s.guardianEmail || s.parentEmail) base.guardianEmail = s.guardianEmail || s.parentEmail;
        if (s.loginId) base.portalLoginId = s.loginId; // NEVER include password
        if (s.admissionDate) base.admissionDate = formatIsoDateReadable(s.admissionDate);
        if (assignedDriver) {
          base.assignedTransport = `${assignedDriver.vanName} (${assignedDriver.driverName}${
            assignedDriver.routeArea ? ` · ${assignedDriver.routeArea}` : ''
          })`;
        }
        if (allowFeeDetails) {
          base.monthlyFeePkr = Math.max(0, Math.round(Number(s.monthlyFee) || 0));
          const feeAgg = feeByStudentId.get(s.id);
          if (feeAgg) {
            base.feeVoucherSummary = feeAgg;
          }
        }
      }

      return base;
    });

    payload.students = {
      totalEnrolled: activeCampusStudents.length,
      ...(isRootMainPrincipal ? { networkTotalEnrolled: scopedStudents.length } : {}),
      byClass,
      studentList: activeCampusStudents.slice(0, 40).map((s) => ({
        name: s.name,
        className: normalizeClassLabel(s.className),
        section: s.section,
        campusName: resolveCampusName(s.schoolId || schoolId),
      })),
      studentDirectory,
      ...(allowFeeDetails && !isTeacher
        ? {
            expectedMonthlyTuitionRollPkr: activeCampusStudents.reduce(
              (sum, s) => sum + Math.max(0, Math.round(Number(s.monthlyFee) || 0)),
              0
            ),
          }
        : {}),
    };
  }

  if (canMod('classes')) {
    payload.classesAndSections = snapshot.classSectionsByCampus ?? {};
  }

  if (canMod('hr') && !isTeacher) {
    const staff =
      isRootMainPrincipal &&
      Array.isArray(snapshot.allStaffMembers) &&
      snapshot.allStaffMembers.length > 0
        ? snapshot.allStaffMembers
        : snapshot.staffMembers ?? [];
    const activeCampusStaff = isRootMainPrincipal
      ? staff.filter((m) => !schoolId || m.schoolId === schoolId)
      : staff;
    const roleCounts: Record<string, number> = {};
    for (const m of activeCampusStaff) {
      const r = normalizeStaffRoleName(m.roleTitle) || 'Staff';
      roleCounts[r] = (roleCounts[r] ?? 0) + 1;
    }

    const staffPayslipPool =
      isRootMainPrincipal &&
      Array.isArray(snapshot.allStaffPayslips) &&
      snapshot.allStaffPayslips.length > 0
        ? snapshot.allStaffPayslips
        : snapshot.staffPayslips ?? [];
    const latestStaffPayslipById = new Map<string, { payMonth: string; status: string; netPayablePkr: number }>();
    if (allowPayrollDetails) {
      for (const ps of staffPayslipPool) {
        const prev = latestStaffPayslipById.get(ps.staffId);
        if (!prev || String(ps.payMonth || '') >= prev.payMonth) {
          latestStaffPayslipById.set(ps.staffId, {
            payMonth: String(ps.payMonth || ''),
            status: String(ps.status || 'Pending'),
            netPayablePkr: computePayslipNetPayable(ps.baseSalary, ps.bonus, ps.deductions),
          });
        }
      }
    }

    const staffDirectory = staff.slice(0, isRootMainPrincipal ? 200 : 80).map((m) => {
      const latestSlip = latestStaffPayslipById.get(m.id);
      const entry: Record<string, unknown> = {
        staffCode: m.id,
        name: m.name,
        role: normalizeStaffRoleName(m.roleTitle) || 'Staff',
        department: m.department || undefined,
        phone: m.phone || undefined,
        email: m.email || undefined,
        joiningDate: m.joiningDate ? formatIsoDateReadable(m.joiningDate) : undefined,
        status: m.status,
        schoolId: m.schoolId || schoolId,
        campusName: resolveCampusName(m.schoolId || schoolId),
        shiftTiming:
          m.shiftStartTime && m.shiftEndTime ? `${m.shiftStartTime} – ${m.shiftEndTime}` : undefined,
        assignedClasses: Array.isArray(m.assignedClasses) && m.assignedClasses.length > 0
          ? m.assignedClasses
          : undefined,
        leaveBalance: m.leaveBalance,
      };
      if (allowPayrollDetails) {
        entry.monthlySalaryPkr = Math.max(0, Math.round(Number(m.monthlySalary) || 0));
        if (latestSlip) {
          entry.latestPayrollStatus = `${latestSlip.status} (${latestSlip.payMonth} · PKR ${latestSlip.netPayablePkr.toLocaleString('en-US')})`;
        }
      }
      return entry;
    });

    payload.hrAndStaff = {
      totalStaff: activeCampusStaff.length,
      ...(isRootMainPrincipal ? { networkTotalStaff: staff.length } : {}),
      activeCount: activeCampusStaff.filter((m) => m.status === 'Active').length,
      onLeaveCount: activeCampusStaff.filter((m) => m.status === 'On Leave').length,
      configuredRoles: snapshot.campusStaffRoles ?? [],
      headcountByRole: roleCounts,
      staffDirectory,
    };
  }

  if (canMod('attendance')) {
    const stuAtt = snapshot.studentAttendance ?? [];
    const empAtt = !isTeacher ? snapshot.employeeAttendance ?? [] : [];
    const stuToday = stuAtt.filter((r) => r.date === today);
    const empToday = empAtt.filter((r) => r.date === today);
    const stuById = new Map((snapshot.students ?? []).map((s) => [s.id, s]));
    const staffById = new Map((snapshot.staffMembers ?? []).map((s) => [s.id, s]));

    payload.attendanceToday = {
      students: {
        markedCount: stuToday.length,
        present: stuToday.filter((r) => r.status === 'Present').length,
        absent: stuToday.filter((r) => r.status === 'Absent').length,
        late: stuToday.filter((r) => r.status === 'Late').length,
        leave: stuToday.filter((r) => r.status === 'Leave').length,
        absentStudents: stuToday
          .filter((r) => r.status === 'Absent')
          .slice(0, 12)
          .map((r) => {
            const st = stuById.get(r.studentId);
            return st ? `${st.name} (${st.className})` : r.studentId;
          }),
      },
      ...(!isTeacher
        ? {
            employees: {
              markedCount: empToday.length,
              present: empToday.filter((r) => r.status === 'Present').length,
              absent: empToday.filter((r) => r.status === 'Absent').length,
              halfDay: empToday.filter((r) => r.status === 'Half Day').length,
              onLeave: empToday.filter((r) => r.status === 'On Leave').length,
              absentStaff: empToday
                .filter((r) => r.status === 'Absent')
                .slice(0, 10)
                .map((r) => {
                  const sf = staffById.get(r.staffId);
                  return sf ? `${sf.name} (${sf.roleTitle})` : r.staffId;
                }),
            },
          }
        : {}),
    };
  }

  if (canMod('leaves') && !isTeacher) {
    const leaves = snapshot.leaves ?? [];
    const pending = leaves.filter((l) => l.status === 'Pending');
    payload.leaves = {
      pendingCount: pending.length,
      pendingRequests: pending.slice(0, 10).map((l) => ({
        applicantName: l.applicantName,
        applicantType: l.applicantType,
        leaveType: l.leaveType,
        daysCount: l.daysCount,
        fromDate: formatIsoDateReadable(l.fromDate),
        toDate: formatIsoDateReadable(l.toDate),
      })),
    };
  }

  if (canMod('transport') && !isTeacher) {
    const drivers =
      isRootMainPrincipal && Array.isArray(snapshot.allDrivers) && snapshot.allDrivers.length > 0
        ? snapshot.allDrivers
        : snapshot.drivers ?? [];
    const activeCampusDrivers = isRootMainPrincipal
      ? drivers.filter((d) => !schoolId || d.schoolId === schoolId)
      : drivers;
    const schoolVans = activeCampusDrivers.filter(
      (d) => normalizeDriverTransportType(d.transportType, d.vanType) === 'SCHOOL_VAN'
    );
    const outsourced = activeCampusDrivers.filter(
      (d) => normalizeDriverTransportType(d.transportType, d.vanType) === 'OUTSOURCED'
    );
    const allStudents =
      isRootMainPrincipal && Array.isArray(snapshot.allStudents) && snapshot.allStudents.length > 0
        ? snapshot.allStudents
        : snapshot.students ?? [];
    const transportDirectory = drivers.slice(0, isRootMainPrincipal ? 120 : 50).map((d) => {
      const isSchoolVan = normalizeDriverTransportType(d.transportType, d.vanType) === 'SCHOOL_VAN';
      const linkedCount =
        allStudents.filter((s) => s.assignedDriverId === d.id).length ||
        d.assignedStudentsCount ||
        0;
      const cnic = extractOptionalDriverMeta(d, ['cnic', 'driverCnic']);
      const licenseNumber = extractOptionalDriverMeta(d, ['licenseNumber', 'licenseNo', 'drivingLicense']);
      const entry: Record<string, unknown> = {
        id: d.id,
        name: d.driverName,
        driverName: d.driverName,
        phone: d.contactNo || undefined,
        driverPhone: d.contactNo || undefined,
        ...(cnic ? { cnic } : {}),
        ...(licenseNumber ? { licenseNumber } : {}),
        vanName: d.vanName,
        vanNumber: d.vehicleNumber,
        vehicleNumber: d.vehicleNumber,
        vehicleType: isSchoolVan ? 'School Van' : 'Outsourced',
        route: d.routeArea || undefined,
        routeName: d.routeArea || undefined,
        assignedStudentsCount: linkedCount,
        status: d.status,
        schoolId: d.schoolId || schoolId,
        campusName: resolveCampusName(d.schoolId || schoolId),
      };
      if (allowPayrollDetails) {
        const rate = isSchoolVan ? Math.max(0, Math.round(Number(d.monthlySalary) || 0)) : 0;
        entry.monthlySalaryPkr = rate;
        entry.ratePkr = rate;
        entry.monthlySalaryOrRatePkr = rate;
      }
      return entry;
    });

    payload.transport = {
      totalDrivers: activeCampusDrivers.length,
      ...(isRootMainPrincipal ? { networkTotalDrivers: drivers.length } : {}),
      schoolVansCount: schoolVans.length,
      outsourcedCount: outsourced.length,
      fleetSample: transportDirectory,
      transportDirectory,
    };
  }

  if (canMod('academics')) {
    const homework = snapshot.homework ?? [];
    const plans = snapshot.lessonPlans ?? [];
    const marks = snapshot.marks ?? [];
    payload.academics = {
      homeworkCount: homework.length,
      recentHomework: homework.slice(0, 8).map((hw) => ({
        className: hw.className,
        section: hw.section,
        subject: hw.subject,
        title: hw.title,
        dueDate: formatIsoDateReadable(hw.dueDate),
      })),
      lessonPlansCount: plans.length,
      marksRecordedCount: marks.length,
      publishedMarksCount: marks.filter((m) => m.status === 'Published').length,
      draftMarksCount: marks.filter((m) => m.status !== 'Published').length,
    };
  }

  if (canMod('calendar')) {
    payload.upcomingCalendarEvents = (snapshot.calendarEvents ?? [])
      .filter((ev) => ev.endDate >= today)
      .sort((a, b) => a.startDate.localeCompare(b.startDate))
      .slice(0, 10)
      .map((ev) => ({
        title: ev.title,
        category: ev.category,
        startDate: formatIsoDateReadable(ev.startDate),
        endDate: formatIsoDateReadable(ev.endDate),
      }));
  }

  // Strictly financial sections — ONLY included when allowFinancial is true
  if (allowFinancial) {
    const slips = snapshot.feeSlips ?? [];
    let totalNet = 0;
    let totalPaid = 0;
    let totalBalance = 0;
    let paidCount = 0;
    let partialCount = 0;
    let unpaidCount = 0;
    const pendingTop: Array<{ studentName: string; className: string; slipNumber: string; balanceDuePkr: number }> = [];

    for (const slip of slips) {
      const totals = calculateFeeSlipTotals({
        tuitionFee: slip.tuitionFee ?? 0,
        transportFee: slip.transportFee ?? 0,
        otherCharges: slip.otherCharges ?? 0,
        discount: slip.discount ?? 0,
        paidAmount: slip.paidAmount ?? 0,
      });
      totalNet += totals.netPayable;
      totalPaid += totals.paidAmount;
      totalBalance += totals.balanceDue;
      if (slip.status === 'PAID' || totals.balanceDue === 0) {
        paidCount += 1;
      } else {
        if (slip.status === 'PARTIAL') partialCount += 1;
        else unpaidCount += 1;
        pendingTop.push({
          studentName: slip.studentName || 'Student',
          className: slip.className || '—',
          slipNumber: slip.slipNumber || slip.id,
          balanceDuePkr: totals.balanceDue,
        });
      }
    }
    pendingTop.sort((a, b) => b.balanceDuePkr - a.balanceDuePkr);

    payload.feeVouchers = {
      totalSlips: slips.length,
      netBilledPkr: totalNet,
      collectedPkr: totalPaid,
      pendingBalancePkr: totalBalance,
      paidCount,
      partialCount,
      unpaidCount,
      highestPending: pendingTop.slice(0, 6),
    };

    const staffMembers = snapshot.staffMembers ?? [];
    const schoolVanDrivers = (snapshot.drivers ?? []).filter(
      (d) => normalizeDriverTransportType(d.transportType, d.vanType) === 'SCHOOL_VAN'
    );
    const staffRoll = staffMembers.reduce(
      (sum, m) => sum + Math.max(0, Math.round(Number(m.monthlySalary) || 0)),
      0
    );
    const driverRoll = schoolVanDrivers.reduce(
      (sum, d) => sum + Math.max(0, Math.round(Number(d.monthlySalary) || 0)),
      0
    );
    const allPayslips = [
      ...(snapshot.staffPayslips ?? []),
      ...(snapshot.driverPayslips ?? []),
    ];
    let payslipsPaidPkr = 0;
    let payslipsPendingPkr = 0;
    for (const ps of allPayslips) {
      const net = computePayslipNetPayable(ps.baseSalary, ps.bonus, ps.deductions);
      if (String(ps.status || '').toUpperCase() === 'PAID') payslipsPaidPkr += net;
      else payslipsPendingPkr += net;
    }

    payload.payroll = {
      monthlyStaffCommitmentPkr: staffRoll,
      monthlySchoolVanDriverCommitmentPkr: driverRoll,
      totalMonthlyPayrollRollPkr: staffRoll + driverRoll,
      recordedPayslipsCount: allPayslips.length,
      paidPayslipsTotalPkr: payslipsPaidPkr,
      pendingPayslipsTotalPkr: payslipsPendingPkr,
    };

    const ledger = snapshot.cashLedgerEntries ?? [];
    const cashInTotal = ledger
      .filter((e) => e.type === 'CASH_IN')
      .reduce((sum, e) => sum + Math.max(0, Math.round(Number(e.amountPkr) || 0)), 0);
    const expensesTotal = ledger
      .filter((e) => e.type !== 'CASH_IN')
      .reduce((sum, e) => sum + Math.max(0, Math.round(Number(e.amountPkr) || 0)), 0);

    payload.dailyExpensesAndCashInHand = {
      totalEntries: ledger.length,
      totalCashInPkr: cashInTotal,
      totalExpensesPkr: expensesTotal,
      availableCashInHandBalancePkr: cashInTotal - expensesTotal,
      recentEntries: [...ledger]
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 8)
        .map((e) => ({
          date: formatIsoDateReadable(e.date),
          type: e.type === 'CASH_IN' ? 'Cash In' : 'Expense',
          category: e.category,
          description: e.description,
          amountPkr: e.amountPkr,
        })),
    };
  }

  // Multi-Branch Network Overview — strictly Root Main Campus SCHOOL_ADMIN (!parentSchoolId) and SUPER_ADMIN
  const branchNetwork = buildBranchNetworkOverview(snapshot);
  if (branchNetwork) {
    payload.branchNetwork = branchNetwork;
  }

  // Subscription Plan & Feature Comparison — strictly SCHOOL_ADMIN and SUPER_ADMIN
  const subscriptionOverview = buildSubscriptionOverview(snapshot);
  if (subscriptionOverview) {
    payload.subscriptionOverview = subscriptionOverview;
  }

  // Direct Support & Custom Requests Summary — strictly SCHOOL_ADMIN and SUPER_ADMIN
  const supportSummary = buildSupportSummary(snapshot);
  if (supportSummary) {
    payload.supportSummary = supportSummary;
  }

  return payload;
}

function buildVoiceFallbackResponse(
  effectiveText: string,
  snapshot: AiAssistantContextSnapshot,
  history: AssistantHistoryTurn[],
  preferredLanguage: VoiceLanguagePreference
): AiAssistantResponse {
  if (effectiveText.trim()) {
    return generateEduCoreAiResponse(effectiveText, snapshot, history);
  }
  const allowFinancial =
    roleCanViewFinancials(snapshot.activeRole) &&
    (snapshot.canViewFinancials === undefined ? true : Boolean(snapshot.canViewFinancials));
  return {
    replyText:
      preferredLanguage === 'ur'
        ? 'Live voice transcription abhi available nahi hai aur browser se awaaz text mein convert nahi ho saki. Baraye meherbani apna sawal type karein ya Chrome/Edge mein dobara koshish karein.'
        : 'Live voice AI is temporarily unavailable and no browser transcript was captured. Please type your question or try speaking again in Chrome/Edge.',
    suggestedFollowUps: getSuggestedPromptsForRole(snapshot.activeRole, allowFinancial).slice(0, 4),
  };
}

export async function askIdentityAssistant(
  query: string,
  snapshot: AiAssistantContextSnapshot,
  history: AssistantHistoryTurn[],
  audioInput?: VoiceAudioInput
): Promise<GeminiAssistantResult> {
  const trimmedQuery = query.trim();
  const browserTranscript = (audioInput?.browserTranscript || '').trim();
  const effectiveText = trimmedQuery || browserTranscript;
  const preferredLanguage: VoiceLanguagePreference = audioInput?.preferredLanguage ?? 'auto';

  // 1. HARD PRE-LLM POLICY GATE (runs locally on text AND browserTranscript BEFORE any API call)
  if (trimmedQuery) {
    const blocked = checkPreLlmPolicyBlock(trimmedQuery, snapshot);
    if (blocked) {
      return {
        ...blocked,
        source: 'policy-block',
        ...(browserTranscript ? { transcript: browserTranscript } : {}),
      };
    }
  }
  if (browserTranscript) {
    const blockedVoice = checkPreLlmPolicyBlock(browserTranscript, snapshot);
    if (blockedVoice) {
      return {
        ...blockedVoice,
        source: 'policy-block',
        transcript: browserTranscript,
      };
    }
  }

  const allowFinancial =
    roleCanViewFinancials(snapshot.activeRole) &&
    (snapshot.canViewFinancials === undefined ? true : Boolean(snapshot.canViewFinancials));

  const scopedContext = buildRoleScopedContextPayload(snapshot);
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), audioInput ? 28000 : 18000);

  try {
    const res = await fetch('/api/ai/assistant', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        query: trimmedQuery,
        history: history.slice(-10),
        role: snapshot.activeRole,
        displayRoleLabel: snapshot.activeDisplayRoleLabel,
        schoolName: snapshot.schoolName,
        schoolCity: snapshot.schoolCity,
        userName:
          snapshot.activeRole === 'STUDENT_PARENT'
            ? snapshot.currentStudent?.name || snapshot.activeUser?.name || ''
            : snapshot.activeUser?.name || '',
        canViewFinancials: allowFinancial,
        allowedModules: snapshot.allowedCampusModules ?? [],
        scopedContext,
        ...(audioInput ? { audioInput } : {}),
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => null);
      const isMissingKey =
        res.status === 503 ||
        errData?.code === 'KEY_MISSING' ||
        errData?.reason === 'missing_key';
      const diagnostic =
        sanitizeDiagnostic(errData?.error) ||
        sanitizeDiagnostic(errData?.reason) ||
        `HTTP ${res.status}`;
      const fallback = buildVoiceFallbackResponse(
        effectiveText,
        snapshot,
        history,
        preferredLanguage
      );
      return {
        ...fallback,
        source: 'local-fallback',
        fallbackReason: isMissingKey ? 'missing_key' : 'offline_or_error',
        diagnostic,
        ...(browserTranscript ? { transcript: browserTranscript } : {}),
      };
    }

    const data = await res.json();
    const responseText =
      typeof data?.reply === 'string' && data.reply.trim()
        ? data.reply
        : typeof data?.replyText === 'string' && data.replyText.trim()
        ? data.replyText
        : '';
    const serverTranscript =
      typeof data?.transcript === 'string' && data.transcript.trim()
        ? data.transcript.trim()
        : browserTranscript || undefined;

    if (data?.source === 'policy-block' && responseText) {
      return {
        replyText: sanitizeClientText(responseText),
        suggestedFollowUps: getSuggestedPromptsForRole(snapshot.activeRole, allowFinancial).slice(0, 4),
        source: 'policy-block',
        ...(serverTranscript ? { transcript: serverTranscript } : {}),
      };
    }

    if ((data?.ok || data?.source === 'gemini') && responseText) {
      return {
        replyText: sanitizeClientText(responseText),
        suggestedFollowUps: getSuggestedPromptsForRole(snapshot.activeRole, allowFinancial).slice(0, 4),
        source: 'gemini',
        model: typeof data.model === 'string' && data.model.trim() ? data.model : 'gemini-2.5-flash',
        ...(serverTranscript ? { transcript: serverTranscript } : {}),
      };
    }

    const fallback = buildVoiceFallbackResponse(
      effectiveText,
      snapshot,
      history,
      preferredLanguage
    );
    return {
      ...fallback,
      source: 'local-fallback',
      fallbackReason: 'offline_or_error',
      diagnostic: 'Invalid AI response format',
      ...(browserTranscript ? { transcript: browserTranscript } : {}),
    };
  } catch {
    const fallback = buildVoiceFallbackResponse(
      effectiveText,
      snapshot,
      history,
      preferredLanguage
    );
    return {
      ...fallback,
      source: 'local-fallback',
      fallbackReason: 'offline_or_error',
      diagnostic: 'Network error reaching /api/ai/assistant',
      ...(browserTranscript ? { transcript: browserTranscript } : {}),
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}
