import {
  AiAssistantContextSnapshot,
  AiAssistantResponse,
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
} from './types';

export interface AssistantHistoryTurn {
  role: 'user' | 'assistant';
  text: string;
}

export type AiResponseSource = 'gemini' | 'local-fallback' | 'policy-block';

export interface GeminiAssistantResult extends AiAssistantResponse {
  source: AiResponseSource;
  fallbackReason?: 'missing_key' | 'offline_or_error';
  model?: string;
}

export interface GeminiStatusResult {
  configured: boolean;
  model: string;
}

export async function fetchGeminiStatus(): Promise<GeminiStatusResult> {
  try {
    const res = await fetch('/api/ai/status', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      return { configured: false, model: 'gemini-3.5-flash-lite' };
    }
    const data = await res.json();
    return {
      configured: Boolean(data?.configured),
      model: typeof data?.model === 'string' ? data.model : 'gemini-3.5-flash-lite',
    };
  } catch {
    return { configured: false, model: 'gemini-3.5-flash-lite' };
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

  const payload: Record<string, unknown> = {
    schoolName: snapshot.schoolName,
    schoolCity: snapshot.schoolCity,
    today: formatIsoDateReadable(today),
    role: snapshot.activeDisplayRoleLabel || snapshot.activeRole,
  };

  if (canMod('students')) {
    const rawStudents = snapshot.students ?? [];
    const scopedStudents = isTeacher
      ? rawStudents.filter((s) => isStudentAssignedToTeacher(s, snapshot.currentStaffMember ?? null))
      : rawStudents;
    const byClass: Record<string, number> = {};
    for (const s of scopedStudents) {
      const cls = normalizeClassLabel(s.className);
      byClass[cls] = (byClass[cls] ?? 0) + 1;
    }
    payload.students = {
      totalEnrolled: scopedStudents.length,
      byClass,
      studentList: scopedStudents.slice(0, 40).map((s) => ({
        name: s.name,
        className: normalizeClassLabel(s.className),
        section: s.section,
      })),
      ...(allowFinancial
        ? {
            expectedMonthlyTuitionRollPkr: scopedStudents.reduce(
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
    const staff = snapshot.staffMembers ?? [];
    const roleCounts: Record<string, number> = {};
    for (const m of staff) {
      const r = m.roleTitle || 'Staff';
      roleCounts[r] = (roleCounts[r] ?? 0) + 1;
    }
    payload.hrAndStaff = {
      totalStaff: staff.length,
      activeCount: staff.filter((m) => m.status === 'Active').length,
      onLeaveCount: staff.filter((m) => m.status === 'On Leave').length,
      configuredRoles: snapshot.campusStaffRoles ?? [],
      headcountByRole: roleCounts,
      staffDirectory: staff.slice(0, 40).map((m) => ({
        name: m.name,
        roleTitle: m.roleTitle || 'Staff',
        status: m.status,
      })),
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
    const drivers = snapshot.drivers ?? [];
    const schoolVans = drivers.filter(
      (d) => normalizeDriverTransportType(d.transportType, d.vanType) === 'SCHOOL_VAN'
    );
    const outsourced = drivers.filter(
      (d) => normalizeDriverTransportType(d.transportType, d.vanType) === 'OUTSOURCED'
    );
    payload.transport = {
      totalDrivers: drivers.length,
      schoolVansCount: schoolVans.length,
      outsourcedCount: outsourced.length,
      fleetSample: drivers.slice(0, 25).map((d) => ({
        driverName: d.driverName,
        vanName: d.vanName,
        vehicleNumber: d.vehicleNumber,
        type:
          normalizeDriverTransportType(d.transportType, d.vanType) === 'SCHOOL_VAN'
            ? 'School Van'
            : 'Outsourced',
        routeArea: d.routeArea,
        ...(allowFinancial &&
        normalizeDriverTransportType(d.transportType, d.vanType) === 'SCHOOL_VAN'
          ? { monthlySalaryPkr: d.monthlySalary ?? 0 }
          : {}),
      })),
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

  return payload;
}

export async function askIdentityAssistant(
  query: string,
  snapshot: AiAssistantContextSnapshot,
  history: AssistantHistoryTurn[]
): Promise<GeminiAssistantResult> {
  // 1. HARD PRE-LLM POLICY GATE (runs locally BEFORE any API call)
  const blocked = checkPreLlmPolicyBlock(query, snapshot);
  if (blocked) {
    return {
      ...blocked,
      source: 'policy-block',
    };
  }

  const allowFinancial =
    roleCanViewFinancials(snapshot.activeRole) &&
    (snapshot.canViewFinancials === undefined ? true : Boolean(snapshot.canViewFinancials));

  const scopedContext = buildRoleScopedContextPayload(snapshot);
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 18000);

  try {
    const res = await fetch('/api/ai/assistant', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        query: query.trim(),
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
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => null);
      const isMissingKey = res.status === 503 || errData?.reason === 'missing_key';
      const fallback = generateEduCoreAiResponse(query, snapshot);
      return {
        ...fallback,
        source: 'local-fallback',
        fallbackReason: isMissingKey ? 'missing_key' : 'offline_or_error',
      };
    }

    const data = await res.json();
    const responseText =
      typeof data?.reply === 'string' && data.reply.trim()
        ? data.reply
        : typeof data?.replyText === 'string' && data.replyText.trim()
        ? data.replyText
        : '';

    if (data?.source === 'policy-block' && responseText) {
      return {
        replyText: sanitizeClientText(responseText),
        suggestedFollowUps: getSuggestedPromptsForRole(snapshot.activeRole, allowFinancial).slice(0, 4),
        source: 'policy-block',
      };
    }

    if (data?.ok && responseText) {
      return {
        replyText: sanitizeClientText(responseText),
        suggestedFollowUps: getSuggestedPromptsForRole(snapshot.activeRole, allowFinancial).slice(0, 4),
        source: 'gemini',
        model: typeof data.model === 'string' ? data.model : 'gemini-3.5-flash-lite',
      };
    }

    const fallback = generateEduCoreAiResponse(query, snapshot);
    return {
      ...fallback,
      source: 'local-fallback',
      fallbackReason: 'offline_or_error',
    };
  } catch {
    const fallback = generateEduCoreAiResponse(query, snapshot);
    return {
      ...fallback,
      source: 'local-fallback',
      fallbackReason: 'offline_or_error',
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}
