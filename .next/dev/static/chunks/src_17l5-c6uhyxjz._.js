(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,"[project]/src/components/providers/AppProviders.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "AppProviders",
    ()=>AppProviders
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$context$2f$TenantContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/context/TenantContext.tsx [app-client] (ecmascript)");
'use client';
;
;
function AppProviders({ children }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$context$2f$TenantContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["TenantProvider"], {
        children: children
    }, void 0, false, {
        fileName: "[project]/src/components/providers/AppProviders.tsx",
        lineNumber: 7,
        columnNumber: 10
    }, this);
}
_c = AppProviders;
var _c;
__turbopack_context__.k.register(_c, "AppProviders");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/context/TenantContext.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "TenantProvider",
    ()=>TenantProvider,
    "useTenant",
    ()=>useTenant
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/mock-data.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$payroll$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/payroll-utils.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$subscription$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/subscription-utils.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/types.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$pdf$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/pdf-utils.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$transport$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/transport-utils.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$homework$2d$access$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/homework-access.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$fee$2d$voucher$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/fee-voucher-utils.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/attendance-utils.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$geofence$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/geofence-utils.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
'use client';
;
;
;
;
;
;
;
;
;
;
;
const STORAGE_KEY = 'educore_saas_phase1_state_v1';
function findStaffMemberForUser(user, staffMembers, preferredSchoolId) {
    if (!user || user.role === 'SUPER_ADMIN' || user.role === 'STUDENT_PARENT') {
        return null;
    }
    const targetSchoolId = preferredSchoolId ?? user.schoolId ?? null;
    const scopedStaff = targetSchoolId ? staffMembers.filter((s)=>s.schoolId === targetSchoolId) : staffMembers;
    if (user.staffId) {
        const byId = scopedStaff.find((s)=>s.id === user.staffId);
        if (byId) return byId;
        if (!targetSchoolId) {
            const anyById = staffMembers.find((s)=>s.id === user.staffId);
            if (anyById) return anyById;
        }
    }
    const emailLower = (user.email || '').trim().toLowerCase();
    if (emailLower) {
        const byEmail = scopedStaff.find((s)=>(s.email || '').trim().toLowerCase() === emailLower);
        if (byEmail) return byEmail;
        if (!targetSchoolId) {
            const anyByEmail = staffMembers.find((s)=>(s.email || '').trim().toLowerCase() === emailLower);
            if (anyByEmail) return anyByEmail;
        }
    }
    const nameLower = (user.name || '').trim().toLowerCase();
    if (nameLower && targetSchoolId) {
        const byName = scopedStaff.find((s)=>(s.name || '').trim().toLowerCase() === nameLower);
        if (byName) return byName;
    }
    return null;
}
function buildSeededCampusSectionsMap() {
    const map = {};
    for (const cls of __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ALL_CLASS_OPTIONS"]){
        map[cls] = [
            ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_CLASS_SECTIONS"]
        ];
    }
    return map;
}
function hydrateClassSectionsBySchool(params) {
    const { rawMap, schools, students, staffMembers, studentAttendance, examMarks, homeworkItems, lessonPlans, feeSlips } = params;
    const rawBySchool = rawMap && typeof rawMap === 'object' && !Array.isArray(rawMap) ? rawMap : {};
    const schoolIds = new Set(schools.map((s)=>s.id));
    for (const key of Object.keys(rawBySchool)){
        if (key) schoolIds.add(key);
    }
    // Collect sections already referenced in active/legacy records per school & class
    const discoveredBySchoolClass = new Map();
    const recordSection = (schoolId, rawClass, rawSection)=>{
        if (!schoolId || !rawSection) return;
        const normalizedSec = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeSectionName"])(rawSection);
        if (!normalizedSec) return;
        const cls = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(rawClass);
        if (!discoveredBySchoolClass.has(schoolId)) {
            discoveredBySchoolClass.set(schoolId, new Map());
        }
        const clsMap = discoveredBySchoolClass.get(schoolId);
        const list = clsMap.get(cls) ?? [];
        list.push(normalizedSec);
        clsMap.set(cls, list);
    };
    for (const stu of students){
        recordSection(stu.schoolId, stu.className, stu.section);
    }
    for (const rec of studentAttendance){
        recordSection(rec.schoolId, rec.className, rec.section);
    }
    for (const mark of examMarks){
        recordSection(mark.schoolId, mark.className, mark.section);
    }
    for (const hw of homeworkItems){
        recordSection(hw.schoolId, hw.className, hw.section);
    }
    for (const lp of lessonPlans){
        recordSection(lp.schoolId, lp.className, lp.section);
    }
    for (const slip of feeSlips){
        recordSection(slip.schoolId, slip.className, slip.section);
    }
    for (const stf of staffMembers){
        if (stf.roleTitle !== 'Teacher') continue;
        const classes = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeAssignedClasses"])(stf.assignedClasses);
        const secs = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeAssignedSections"])(stf.assignedSections);
        for (const cls of classes){
            for (const sec of secs){
                recordSection(stf.schoolId, cls, sec);
            }
        }
    }
    const result = {};
    for (const schoolId of schoolIds){
        const rawSchoolObj = rawBySchool[schoolId];
        const rawSchoolMap = rawSchoolObj && typeof rawSchoolObj === 'object' && !Array.isArray(rawSchoolObj) ? rawSchoolObj : null;
        const schoolDiscovered = discoveredBySchoolClass.get(schoolId);
        const campusMap = {};
        for (const cls of __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ALL_CLASS_OPTIONS"]){
            const persistedList = rawSchoolMap && Array.isArray(rawSchoolMap[cls]) ? rawSchoolMap[cls].filter((x)=>typeof x === 'string') : null;
            const baseSections = persistedList && persistedList.length > 0 ? persistedList : [
                ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_CLASS_SECTIONS"]
            ];
            const discovered = schoolDiscovered?.get(cls) ?? [];
            const sorted = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sortSectionLabels"])([
                ...baseSections,
                ...discovered
            ]);
            campusMap[cls] = sorted.length > 0 ? sorted : [
                ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_CLASS_SECTIONS"]
            ];
        }
        result[schoolId] = campusMap;
    }
    return result;
}
const INITIAL_CLASS_SECTIONS_BY_SCHOOL = hydrateClassSectionsBySchool({
    schools: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_SCHOOLS"],
    students: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_STUDENTS"],
    staffMembers: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_STAFF_MEMBERS"],
    studentAttendance: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_STUDENT_ATTENDANCE"],
    examMarks: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_EXAM_MARKS"],
    homeworkItems: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_HOMEWORK_ITEMS"],
    lessonPlans: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_LESSON_PLANS"],
    feeSlips: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_FEE_SLIPS"]
});
function hydrateStaffRolesBySchool(params) {
    const { rawMap, schools, staffMembers } = params;
    const rawBySchool = rawMap && typeof rawMap === 'object' && !Array.isArray(rawMap) ? rawMap : {};
    const schoolIds = new Set(schools.map((s)=>s.id));
    for (const key of Object.keys(rawBySchool)){
        if (key) schoolIds.add(key);
    }
    for (const stf of staffMembers){
        if (stf.schoolId) schoolIds.add(stf.schoolId);
    }
    const discoveredBySchool = new Map();
    for (const stf of staffMembers){
        if (!stf.schoolId || !stf.roleTitle) continue;
        const normalized = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeStaffRoleName"])(stf.roleTitle);
        if (!normalized) continue;
        const list = discoveredBySchool.get(stf.schoolId) ?? [];
        list.push(normalized);
        discoveredBySchool.set(stf.schoolId, list);
    }
    const result = {};
    for (const schoolId of schoolIds){
        const rawList = rawBySchool[schoolId];
        const persistedList = Array.isArray(rawList) ? rawList.filter((item)=>typeof item === 'string') : null;
        const baseList = persistedList && persistedList.length > 0 ? persistedList : [
            ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_STAFF_ROLES"]
        ];
        const discovered = discoveredBySchool.get(schoolId) ?? [];
        const sorted = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sortStaffRoleLabels"])([
            ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PROTECTED_SYSTEM_STAFF_ROLES"],
            ...baseList,
            ...discovered
        ]);
        result[schoolId] = sorted.length > 0 ? sorted : [
            ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_STAFF_ROLES"]
        ];
    }
    return result;
}
const INITIAL_STAFF_ROLES_BY_SCHOOL = hydrateStaffRolesBySchool({
    schools: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_SCHOOLS"],
    staffMembers: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_STAFF_MEMBERS"]
});
function hydrateBankAccountsBySchool(rawMap, schools) {
    const rawBySchool = rawMap && typeof rawMap === 'object' && !Array.isArray(rawMap) ? rawMap : {};
    const result = {};
    for (const school of schools){
        result[school.id] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeBankAccountSettings"])(rawBySchool[school.id], school.name);
    }
    for (const [schoolId, val] of Object.entries(rawBySchool)){
        if (!result[schoolId] && val && typeof val === 'object') {
            result[schoolId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeBankAccountSettings"])(val, 'School Campus');
        }
    }
    return result;
}
const INITIAL_BANK_ACCOUNTS_BY_SCHOOL = hydrateBankAccountsBySchool({}, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_SCHOOLS"]);
function hydrateLateFeePolicyBySchool(rawMap, schools) {
    const rawBySchool = rawMap && typeof rawMap === 'object' && !Array.isArray(rawMap) ? rawMap : {};
    const result = {};
    for (const school of schools){
        result[school.id] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeLateFeePolicy"])(rawBySchool[school.id]);
    }
    for (const [schoolId, val] of Object.entries(rawBySchool)){
        if (!result[schoolId] && val && typeof val === 'object') {
            result[schoolId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeLateFeePolicy"])(val);
        }
    }
    return result;
}
const INITIAL_LATE_FEE_POLICY_BY_SCHOOL = hydrateLateFeePolicyBySchool({}, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_SCHOOLS"]);
const DEFAULT_STATE = {
    authAccounts: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_AUTH_ACCOUNTS"],
    currentUser: null,
    associateAdmins: [],
    schools: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_SCHOOLS"],
    plans: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SUBSCRIPTION_PLANS"],
    tenantPayments: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_TENANT_PAYMENTS"],
    platformPaymentAccounts: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$subscription$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_PLATFORM_PAYMENT_ACCOUNTS"],
    activeSchoolId: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_SCHOOLS"][0].id,
    activeRole: 'SCHOOL_ADMIN',
    linkedChildren: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_LINKED_CHILDREN"],
    activeChildId: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_LINKED_CHILDREN"][0].id,
    sidebarCollapsed: false,
    staffMembers: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_STAFF_MEMBERS"],
    students: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_STUDENTS"],
    employeeAttendance: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_EMPLOYEE_ATTENDANCE"],
    studentAttendance: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_STUDENT_ATTENDANCE"],
    leaveRequests: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_LEAVE_REQUESTS"],
    examMarks: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_EXAM_MARKS"],
    homeworkItems: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_HOMEWORK_ITEMS"],
    calendarEvents: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_CALENDAR_EVENTS"],
    lessonPlans: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_LESSON_PLANS"],
    drivers: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_DRIVERS"],
    driverPayslips: [],
    staffPayslips: [],
    leaveDeductionOverrides: {},
    feeSlips: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_FEE_SLIPS"],
    bankAccountsBySchool: INITIAL_BANK_ACCOUNTS_BY_SCHOOL,
    lateFeePolicyBySchool: INITIAL_LATE_FEE_POLICY_BY_SCHOOL,
    customSubjectsBySchool: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_CUSTOM_SUBJECTS_BY_SCHOOL"],
    classSectionsBySchool: INITIAL_CLASS_SECTIONS_BY_SCHOOL,
    staffRolesBySchool: INITIAL_STAFF_ROLES_BY_SCHOOL,
    studentSubmissions: {}
};
function syncExpiredStatuses(schools) {
    const now = Date.now();
    return schools.map((school)=>{
        if (school.subscriptionStatus === 'trial' && now >= new Date(school.trialEndsAt).getTime()) {
            return {
                ...school,
                subscriptionStatus: 'expired'
            };
        }
        return school;
    });
}
function loadInitialState() {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return DEFAULT_STATE;
        const parsed = JSON.parse(raw);
        const rawSchools = Array.isArray(parsed.schools) && parsed.schools.length > 0 ? parsed.schools : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_SCHOOLS"];
        const plans = Array.isArray(parsed.plans) && parsed.plans.length > 0 ? parsed.plans.map((p)=>{
            const fallback = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SUBSCRIPTION_PLANS"].find((sp)=>sp.id === p.id);
            const needsPkrMigration = typeof p.monthlyPrice !== 'number' || p.monthlyPrice > 0 && p.monthlyPrice < 1000;
            const monthlyPrice = needsPkrMigration ? fallback?.monthlyPrice ?? Math.max(5000, Math.round((p.monthlyPrice || 100) * 200)) : p.monthlyPrice;
            const yearlyMonthlyPrice = needsPkrMigration ? fallback?.yearlyMonthlyPrice ?? Math.round(monthlyPrice * 0.8) : typeof p.yearlyMonthlyPrice === 'number' && p.yearlyMonthlyPrice >= 1000 ? p.yearlyMonthlyPrice : Math.round(monthlyPrice * 0.8);
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizePlanBranchLimits"])({
                ...fallback,
                ...p,
                monthlyPrice,
                yearlyMonthlyPrice,
                code: p.code || fallback?.code || p.id.toUpperCase(),
                trialDays: typeof p.trialDays === 'number' ? p.trialDays : fallback?.trialDays ?? 7,
                maxStudents: p.maxStudents !== undefined ? p.maxStudents : fallback?.maxStudents ?? null,
                maxStaff: p.maxStaff !== undefined ? p.maxStaff : fallback?.maxStaff ?? null,
                maxBranches: p.maxBranches !== undefined ? p.maxBranches : fallback?.maxBranches ?? 0,
                multiBranchEnabled: typeof p.multiBranchEnabled === 'boolean' ? p.multiBranchEnabled : fallback?.multiBranchEnabled ?? false,
                allowBranches: typeof p.allowBranches === 'boolean' ? p.allowBranches : typeof p.multiBranchEnabled === 'boolean' ? p.multiBranchEnabled : fallback?.allowBranches ?? fallback?.multiBranchEnabled ?? false,
                fullWebsiteAccess: typeof p.fullWebsiteAccess === 'boolean' ? p.fullWebsiteAccess : fallback?.fullWebsiteAccess ?? false,
                isActive: typeof p.isActive === 'boolean' ? p.isActive : true,
                includedModules: Array.isArray(p.includedModules) && p.includedModules.length > 0 ? p.includedModules : fallback?.includedModules ?? [
                    'students',
                    'student-attendance',
                    'hr'
                ],
                features: Array.isArray(p.features) && p.features.length > 0 ? p.features : fallback?.features ?? []
            });
        }) : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SUBSCRIPTION_PLANS"].map(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizePlanBranchLimits"]);
        const schools = syncExpiredStatuses(rawSchools).map((s)=>{
            const migratedCustomFee = typeof s.customMonthlyFee === 'number' && s.customMonthlyFee > 0 && s.customMonthlyFee < 1000 ? s.customMonthlyFee * 200 : s.customMonthlyFee;
            const hydratedGeofence = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$geofence$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeAttendanceGeofence"])(s.attendanceGeofence);
            const baseSchool = {
                ...s,
                ...migratedCustomFee !== s.customMonthlyFee ? {
                    customMonthlyFee: migratedCustomFee
                } : {},
                ...hydratedGeofence ? {
                    attendanceGeofence: hydratedGeofence
                } : {}
            };
            if (baseSchool.planId) return baseSchool;
            const resolved = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["resolveSchoolPlan"])(baseSchool, plans);
            return resolved ? {
                ...baseSchool,
                planId: resolved.id
            } : baseSchool;
        });
        const tenantPayments = Array.isArray(parsed.tenantPayments) ? parsed.tenantPayments.map((pay)=>{
            const normalizedStatus = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$subscription$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeTenantPaymentStatus"])(pay.status);
            const normalizedMethod = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$subscription$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeTenantPaymentMethod"])(pay.method);
            if (pay.amount > 0 && pay.amount < 1000) {
                const seeded = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_TENANT_PAYMENTS"].find((sp)=>sp.id === pay.id);
                const migratedAmount = seeded?.amount ?? (pay.amount === 349 ? 75000 : pay.amount === 169 ? 35000 : pay.amount === 79 ? 15000 : Math.round(pay.amount * 215));
                return {
                    ...pay,
                    amount: migratedAmount,
                    status: normalizedStatus,
                    method: normalizedMethod
                };
            }
            return {
                ...pay,
                status: normalizedStatus,
                method: normalizedMethod
            };
        }) : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_TENANT_PAYMENTS"];
        const platformPaymentAccounts = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$subscription$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["hydratePlatformPaymentAccounts"])(parsed.platformPaymentAccounts);
        const activeSchoolId = schools.some((s)=>s.id === parsed.activeSchoolId) ? parsed.activeSchoolId : schools[0].id;
        const validRoles = [
            'SUPER_ADMIN',
            'ASSOCIATE_ADMIN',
            'SCHOOL_ADMIN',
            'STAFF_ADMIN',
            'TEACHER',
            'STUDENT_PARENT'
        ];
        const activeRole = validRoles.includes(parsed.activeRole) ? parsed.activeRole : 'SCHOOL_ADMIN';
        const linkedChildren = Array.isArray(parsed.linkedChildren) && parsed.linkedChildren.length > 0 ? parsed.linkedChildren.map((c)=>({
                ...c,
                grade: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(c.grade)
            })) : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_LINKED_CHILDREN"];
        const activeChildId = linkedChildren.some((c)=>c.id === parsed.activeChildId) ? parsed.activeChildId : linkedChildren[0].id;
        // Backward-compatible seeding & migration for Auth, Phase 3 & Phase 4 collections
        const rawStudents = Array.isArray(parsed.students) && parsed.students.length > 0 ? parsed.students : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_STUDENTS"];
        const initialStudentById = new Map(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_STUDENTS"].map((s)=>[
                s.id,
                s
            ]));
        const usedLoginIds = [];
        const students = rawStudents.map((stu)=>{
            const seeded = initialStudentById.get(stu.id);
            const school = schools.find((s)=>s.id === stu.schoolId) ?? schools[0];
            const loginId = typeof stu.loginId === 'string' && stu.loginId.trim() ? stu.loginId.trim().toLowerCase() : seeded?.loginId ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["suggestStudentLoginId"])(stu.name, stu.admissionNo, school, usedLoginIds);
            usedLoginIds.push(loginId);
            const password = typeof stu.password === 'string' && stu.password.trim() ? stu.password : seeded?.password ?? __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"];
            const normalizedClass = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(stu.className);
            const monthlyFee = typeof stu.monthlyFee === 'number' && Number.isFinite(stu.monthlyFee) && stu.monthlyFee >= 0 ? Math.round(stu.monthlyFee) : seeded?.monthlyFee ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getDefaultStudentMonthlyFee"])(normalizedClass);
            const resolvedFatherName = typeof stu.fatherName === 'string' && stu.fatherName.trim() || typeof stu.parentName === 'string' && stu.parentName.trim() || seeded?.parentName || '';
            const resolvedMotherName = typeof stu.motherName === 'string' && stu.motherName.trim() ? stu.motherName.trim() : undefined;
            const resolvedGuardianName = typeof stu.guardianName === 'string' && stu.guardianName.trim() ? stu.guardianName.trim() : undefined;
            const resolvedGuardianEmail = typeof stu.guardianEmail === 'string' && stu.guardianEmail.trim() ? stu.guardianEmail.trim().toLowerCase() : undefined;
            const resolvedPhone = typeof stu.contactPhone === 'string' && stu.contactPhone.trim() || typeof stu.phone === 'string' && stu.phone.trim() || seeded?.phone || undefined;
            const resolvedAssignedDriverId = typeof stu.assignedDriverId === 'string' && stu.assignedDriverId.trim() ? stu.assignedDriverId.trim() : stu.assignedDriverId === null ? null : seeded?.assignedDriverId ?? null;
            return {
                ...stu,
                className: normalizedClass,
                fatherName: resolvedFatherName,
                motherName: resolvedMotherName,
                guardianName: resolvedGuardianName,
                guardianEmail: resolvedGuardianEmail,
                parentName: resolvedFatherName || resolvedGuardianName || stu.parentName || '',
                parentEmail: resolvedGuardianEmail ?? stu.parentEmail ?? '',
                phone: resolvedPhone,
                contactPhone: resolvedPhone,
                assignedDriverId: resolvedAssignedDriverId,
                loginId,
                password,
                monthlyFee
            };
        });
        // Hydrate staff first so we can migrate legacy hired Admin Staff auth accounts to STAFF_ADMIN
        const seededStaffMap = new Map(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_STAFF_MEMBERS"].map((s)=>[
                s.id,
                s
            ]));
        const rawHydratedStaff = Array.isArray(parsed.staffMembers) ? parsed.staffMembers.map((raw)=>{
            const seeded = seededStaffMap.get(raw.id);
            const normalizedRoleTitle = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeStaffRoleName"])(raw.roleTitle || seeded?.roleTitle || 'Teacher') || 'Teacher';
            const normalizedClasses = Array.isArray(raw.assignedClasses) ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeAssignedClasses"])(raw.assignedClasses) : normalizedRoleTitle === 'Teacher' ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeAssignedClasses"])(seeded?.assignedClasses) : [];
            const normalizedSections = Array.isArray(raw.assignedSections) ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeAssignedSections"])(raw.assignedSections) : undefined;
            const monthlySalary = typeof raw.monthlySalary === 'number' && Number.isFinite(raw.monthlySalary) && raw.monthlySalary >= 0 ? Math.round(raw.monthlySalary) : seeded?.monthlySalary ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getDefaultStaffSalary"])(normalizedRoleTitle);
            return {
                ...raw,
                roleTitle: normalizedRoleTitle,
                monthlySalary,
                shiftStartTime: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeShiftStartTime"])(raw.shiftStartTime ?? seeded?.shiftStartTime),
                shiftEndTime: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeShiftEndTime"])(raw.shiftEndTime ?? seeded?.shiftEndTime),
                graceMinutes: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeGraceMinutes"])(raw.graceMinutes ?? seeded?.graceMinutes),
                assignedClasses: normalizedClasses,
                assignedSections: normalizedSections && normalizedSections.length > 0 ? normalizedSections : undefined
            };
        }) : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_STAFF_MEMBERS"];
        const schoolOwnerEmails = new Set(schools.map((s)=>(s.adminEmail || '').trim().toLowerCase()).filter(Boolean));
        const hiredAdminStaffEmails = new Set(rawHydratedStaff.filter((stf)=>stf.roleTitle === 'Admin Staff').map((stf)=>(stf.email || '').trim().toLowerCase()).filter((em)=>em && !schoolOwnerEmails.has(em)));
        const rawAuthAccounts = Array.isArray(parsed.authAccounts) && parsed.authAccounts.length > 0 ? parsed.authAccounts : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_AUTH_ACCOUNTS"];
        const migratedStaffAdminEmails = new Set();
        const migratedAccountsMap = new Map();
        for (const acc of rawAuthAccounts){
            const lowerEmail = acc.email.toLowerCase();
            if (acc.id === 'usr-alhuda-parent' || lowerEmail === 'parent@alhuda.edu.pk' || lowerEmail === 'student@alhuda.edu.pk') {
                const zainabAcc = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_AUTH_ACCOUNTS"].find((a)=>a.id === 'usr-stu-zainab');
                if (zainabAcc) {
                    migratedAccountsMap.set(zainabAcc.email.toLowerCase(), zainabAcc);
                    continue;
                }
            }
            // Backward-compatible migration: Hired Admin Staff accounts previously saved as SCHOOL_ADMIN -> STAFF_ADMIN
            const isHiredAdminStaffAccount = !schoolOwnerEmails.has(lowerEmail) && acc.role === 'SCHOOL_ADMIN' && (acc.id.startsWith('usr-stf-') || hiredAdminStaffEmails.has(lowerEmail));
            const migratedRole = isHiredAdminStaffAccount ? 'STAFF_ADMIN' : acc.role;
            if (isHiredAdminStaffAccount) {
                migratedStaffAdminEmails.add(lowerEmail);
            }
            const matchedStaffForAcc = migratedRole === 'TEACHER' || migratedRole === 'STAFF_ADMIN' ? findStaffMemberForUser({
                role: migratedRole,
                staffId: acc.staffId,
                email: acc.email,
                name: acc.name,
                schoolId: acc.schoolId
            }, rawHydratedStaff, acc.schoolId) : null;
            if (lowerEmail === 'superadmin@educore.io') {
                migratedAccountsMap.set('superadmin@identity.pk', {
                    ...acc,
                    email: 'superadmin@identity.pk',
                    role: 'SUPER_ADMIN'
                });
                continue;
            }
            migratedAccountsMap.set(lowerEmail, {
                ...acc,
                role: migratedRole,
                staffId: matchedStaffForAcc?.id ?? acc.staffId,
                demoLabel: matchedStaffForAcc && !acc.isDemoMaster ? `${matchedStaffForAcc.name} (${matchedStaffForAcc.roleTitle})` : acc.demoLabel ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeLegacyGradeText"])(acc.demoLabel) : acc.demoLabel
            });
        }
        // Ensure all initial pre-seeded accounts (including individual student accounts) exist
        for (const seedAcc of __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_AUTH_ACCOUNTS"]){
            if (!migratedAccountsMap.has(seedAcc.email.toLowerCase())) {
                const matchedSeedStaff = seedAcc.role === 'TEACHER' || seedAcc.role === 'STAFF_ADMIN' ? findStaffMemberForUser(seedAcc, rawHydratedStaff, seedAcc.schoolId) : null;
                migratedAccountsMap.set(seedAcc.email.toLowerCase(), {
                    ...seedAcc,
                    staffId: matchedSeedStaff?.id ?? seedAcc.staffId
                });
            }
        }
        // Ensure every student record has an individual AuthAccount
        for (const stu of students){
            const key = stu.loginId.toLowerCase();
            if (!migratedAccountsMap.has(key)) {
                const campus = schools.find((s)=>s.id === stu.schoolId);
                migratedAccountsMap.set(key, {
                    id: `usr-stu-${stu.id}`,
                    name: stu.name,
                    email: stu.loginId,
                    password: stu.password,
                    role: 'STUDENT_PARENT',
                    schoolId: stu.schoolId,
                    studentId: stu.id,
                    demoLabel: `Student · ${stu.name} (${stu.className})`,
                    demoDescription: `${campus?.name ?? 'Campus'} · ${stu.admissionNo}`
                });
            }
        }
        // Hydrate Associate Admin records (backward compatible — defaults to [])
        const associateAdmins = Array.isArray(parsed.associateAdmins) ? parsed.associateAdmins.filter((rec)=>Boolean(rec) && typeof rec.id === 'string' && typeof rec.email === 'string' && rec.email.trim().length > 0 && typeof rec.name === 'string' && rec.name.trim().length > 0).map((rec)=>({
                id: rec.id,
                name: rec.name.trim(),
                email: rec.email.trim().toLowerCase(),
                password: typeof rec.password === 'string' && rec.password.length > 0 ? rec.password : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
                permissions: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeAssociatePermissions"])(rec.permissions),
                isActive: rec.isActive !== false,
                createdAt: typeof rec.createdAt === 'string' ? rec.createdAt : new Date().toISOString(),
                updatedAt: typeof rec.updatedAt === 'string' ? rec.updatedAt : new Date().toISOString(),
                createdByUserId: typeof rec.createdByUserId === 'string' ? rec.createdByUserId : 'usr-super-admin'
            })) : [];
        for (const assoc of associateAdmins){
            migratedAccountsMap.set(assoc.email.toLowerCase(), {
                id: assoc.id,
                name: assoc.name,
                email: assoc.email,
                password: assoc.password,
                role: 'ASSOCIATE_ADMIN',
                schoolId: null,
                associatePermissions: assoc.permissions,
                isActive: assoc.isActive,
                demoLabel: `Associate Admin · ${assoc.name}`,
                demoDescription: `${assoc.permissions.length} assigned module(s)`
            });
        }
        const authAccounts = Array.from(migratedAccountsMap.values());
        const rawCurrentUser = parsed.currentUser && typeof parsed.currentUser.email === 'string' && validRoles.includes(parsed.currentUser.role) ? parsed.currentUser : null;
        const currentUserMigratedRole = rawCurrentUser && rawCurrentUser.role === 'SCHOOL_ADMIN' && !schoolOwnerEmails.has(rawCurrentUser.email.toLowerCase()) && (rawCurrentUser.id.startsWith('usr-stf-') || migratedStaffAdminEmails.has(rawCurrentUser.email.toLowerCase()) || hiredAdminStaffEmails.has(rawCurrentUser.email.toLowerCase())) ? {
            ...rawCurrentUser,
            role: 'STAFF_ADMIN'
        } : rawCurrentUser;
        const currentUserWithStudent = currentUserMigratedRole && currentUserMigratedRole.email.toLowerCase() === 'superadmin@educore.io' ? {
            ...currentUserMigratedRole,
            email: 'superadmin@identity.pk'
        } : currentUserMigratedRole && (currentUserMigratedRole.email.toLowerCase() === 'parent@alhuda.edu.pk' || currentUserMigratedRole.email.toLowerCase() === 'student@alhuda.edu.pk') ? {
            ...currentUserMigratedRole,
            id: 'usr-stu-zainab',
            name: 'Zainab Tariq',
            email: 'zainab@alhuda.edu.pk',
            studentId: 'child-zainab',
            schoolId: 'sch-al-huda-main'
        } : currentUserMigratedRole?.role === 'STUDENT_PARENT' && !currentUserMigratedRole.studentId ? {
            ...currentUserMigratedRole,
            studentId: authAccounts.find((a)=>a.email.toLowerCase() === currentUserMigratedRole.email.toLowerCase())?.studentId ?? students.find((s)=>s.loginId.toLowerCase() === currentUserMigratedRole.email.toLowerCase())?.id ?? students[0]?.id
        } : currentUserMigratedRole;
        const currentUser = currentUserWithStudent && currentUserWithStudent.role === 'ASSOCIATE_ADMIN' ? (()=>{
            const matchedAssoc = associateAdmins.find((a)=>a.id === currentUserWithStudent.id || a.email.toLowerCase() === currentUserWithStudent.email.toLowerCase());
            if (matchedAssoc) {
                return {
                    ...currentUserWithStudent,
                    name: matchedAssoc.name,
                    email: matchedAssoc.email,
                    role: 'ASSOCIATE_ADMIN',
                    schoolId: null,
                    associatePermissions: matchedAssoc.permissions,
                    isActive: matchedAssoc.isActive
                };
            }
            return {
                ...currentUserWithStudent,
                schoolId: null,
                associatePermissions: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeAssociatePermissions"])(currentUserWithStudent.associatePermissions),
                isActive: currentUserWithStudent.isActive !== false
            };
        })() : currentUserWithStudent && (currentUserWithStudent.role === 'TEACHER' || currentUserWithStudent.role === 'STAFF_ADMIN') ? (()=>{
            const matchedStaff = findStaffMemberForUser(currentUserWithStudent, rawHydratedStaff, currentUserWithStudent.schoolId);
            const matchedAcc = authAccounts.find((a)=>a.email.toLowerCase() === currentUserWithStudent.email.toLowerCase());
            const resolvedStaffId = matchedStaff?.id ?? currentUserWithStudent.staffId ?? matchedAcc?.staffId;
            return resolvedStaffId ? {
                ...currentUserWithStudent,
                staffId: resolvedStaffId
            } : currentUserWithStudent;
        })() : currentUserWithStudent;
        // Strict Super Admin isolation: never allow persisted impersonation role
        const enforcedActiveRole = currentUser?.role === 'SUPER_ADMIN' ? 'SUPER_ADMIN' : currentUser ? currentUser.role : activeRole;
        const enforcedActiveSchoolId = (currentUser?.role === 'STUDENT_PARENT' || currentUser?.role === 'STAFF_ADMIN') && currentUser.schoolId && schools.some((s)=>s.id === currentUser.schoolId) ? currentUser.schoolId : activeSchoolId;
        // Legacy migration: Strip any auto-generated Principal / School Owner records from staffMembers
        const removedOwnerStaffIds = new Set();
        const removedOwnerCountBySchool = new Map();
        const staffMembers = rawHydratedStaff.filter((member)=>{
            if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isPrincipalOwnerStaffRecord"])(member, schools, authAccounts)) {
                removedOwnerStaffIds.add(member.id);
                removedOwnerCountBySchool.set(member.schoolId, (removedOwnerCountBySchool.get(member.schoolId) ?? 0) + 1);
                return false;
            }
            return true;
        });
        // Adjust persisted school stats.staffCount if legacy auto-created Principal records were stripped
        const cleanedSchools = removedOwnerCountBySchool.size > 0 ? schools.map((sch)=>{
            const removed = removedOwnerCountBySchool.get(sch.id) ?? 0;
            if (removed === 0) return sch;
            const campusStaffCount = staffMembers.filter((stf)=>stf.schoolId === sch.id).length;
            return {
                ...sch,
                stats: {
                    ...sch.stats,
                    staffCount: Math.max(campusStaffCount, sch.stats.staffCount - removed)
                }
            };
        }) : schools;
        const staffShiftLookup = new Map(staffMembers.map((s)=>[
                s.id,
                {
                    shiftStartTime: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeShiftStartTime"])(s.shiftStartTime),
                    shiftEndTime: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeShiftEndTime"])(s.shiftEndTime),
                    graceMinutes: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeGraceMinutes"])(s.graceMinutes)
                }
            ]));
        const employeeAttendance = (Array.isArray(parsed.employeeAttendance) ? parsed.employeeAttendance : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_EMPLOYEE_ATTENDANCE"]).filter((rec)=>!removedOwnerStaffIds.has(rec.staffId)).map((rec)=>{
            const shiftInfo = staffShiftLookup.get(rec.staffId);
            const appliedShiftStartTime = rec.appliedShiftStartTime ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeShiftStartTime"])(rec.appliedShiftStartTime) : shiftInfo?.shiftStartTime;
            const appliedShiftEndTime = rec.appliedShiftEndTime ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeShiftEndTime"])(rec.appliedShiftEndTime) : shiftInfo?.shiftEndTime;
            const appliedGraceMinutes = rec.appliedGraceMinutes !== undefined ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeGraceMinutes"])(rec.appliedGraceMinutes) : shiftInfo?.graceMinutes;
            const hasValidCheckIn = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["parseTimeToMinutes"])(rec.checkInTime) !== null;
            const checkInTime = hasValidCheckIn ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeShiftStartTime"])(rec.checkInTime) : undefined;
            const hasValidCheckOut = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["parseTimeToMinutes"])(rec.checkOutTime) !== null;
            const checkOutTime = hasValidCheckOut ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeShiftEndTime"])(rec.checkOutTime) : undefined;
            const safeLateMinutes = typeof rec.lateMinutes === 'number' && Number.isFinite(rec.lateMinutes) ? Math.max(0, Math.round(rec.lateMinutes)) : undefined;
            const validStatus = rec.status === 'Present' || rec.status === 'Late' || rec.status === 'Absent' || rec.status === 'Half Day' || rec.status === 'On Leave' ? rec.status : 'Present';
            const safeSource = rec.source === 'MOBILE_GPS' || rec.source === 'ADMIN' ? rec.source : undefined;
            const safeCheckoutSource = rec.checkoutSource === 'ADMIN' || rec.checkoutSource === 'MOBILE_GPS' || rec.checkoutSource === 'SYSTEM_AUTO_5PM' ? rec.checkoutSource : undefined;
            const safeAutoCheckedOut = Boolean(rec.autoCheckedOut && checkOutTime);
            const safeDistance = typeof rec.distanceMeters === 'number' && Number.isFinite(rec.distanceMeters) ? Math.max(0, Math.round(rec.distanceMeters)) : undefined;
            const safeAccuracy = typeof rec.accuracyMeters === 'number' && Number.isFinite(rec.accuracyMeters) ? Math.max(0, Math.round(rec.accuracyMeters)) : undefined;
            const hasValidCapturedCoords = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$geofence$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isValidCoordinatePair"])(rec.capturedLat, rec.capturedLng);
            return {
                ...rec,
                status: validStatus,
                ...checkInTime ? {
                    checkInTime
                } : {
                    checkInTime: undefined
                },
                ...checkOutTime ? {
                    checkOutTime
                } : {
                    checkOutTime: undefined
                },
                ...safeAutoCheckedOut ? {
                    autoCheckedOut: true
                } : {},
                ...safeCheckoutSource && checkOutTime ? {
                    checkoutSource: safeCheckoutSource
                } : {},
                ...typeof rec.isLate === 'boolean' ? {
                    isLate: rec.isLate
                } : validStatus === 'Late' ? {
                    isLate: true
                } : {},
                ...safeLateMinutes !== undefined ? {
                    lateMinutes: safeLateMinutes
                } : {},
                ...rec.manualOverride ? {
                    manualOverride: true
                } : {},
                ...appliedShiftStartTime ? {
                    appliedShiftStartTime
                } : {},
                ...appliedShiftEndTime ? {
                    appliedShiftEndTime
                } : {},
                ...appliedGraceMinutes !== undefined ? {
                    appliedGraceMinutes
                } : {},
                ...safeSource ? {
                    source: safeSource
                } : {},
                ...typeof rec.locationVerified === 'boolean' ? {
                    locationVerified: rec.locationVerified
                } : {},
                ...safeDistance !== undefined ? {
                    distanceMeters: safeDistance
                } : {},
                ...safeAccuracy !== undefined ? {
                    accuracyMeters: safeAccuracy
                } : {},
                ...hasValidCapturedCoords ? {
                    capturedLat: Number(Number(rec.capturedLat).toFixed(6)),
                    capturedLng: Number(Number(rec.capturedLng).toFixed(6))
                } : {}
            };
        });
        const reconciledEmployeeAttendance = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["reconcileAutoCheckOutAt5PM"])(employeeAttendance).records;
        const studentAttendance = Array.isArray(parsed.studentAttendance) ? parsed.studentAttendance.map((rec)=>({
                ...rec,
                className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(rec.className)
            })) : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_STUDENT_ATTENDANCE"];
        const leaveRequests = (Array.isArray(parsed.leaveRequests) ? parsed.leaveRequests : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_LEAVE_REQUESTS"]).filter((raw)=>!(raw.applicantType === 'EMPLOYEE' && removedOwnerStaffIds.has(raw.applicantId))).map((raw)=>{
            const rawStatus = String(raw.status ?? 'Pending').trim().toUpperCase();
            const isStudentApplicant = raw.applicantType === 'STUDENT';
            const normalizedStatus = rawStatus === 'APPROVED' ? isStudentApplicant ? 'APPROVED' : 'Approved' : rawStatus === 'REJECTED' ? 'Rejected' : 'Pending';
            const rawPayType = raw.payType === 'PAID' || raw.payType === 'UNPAID' ? raw.payType : undefined;
            const payType = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["resolveLeavePayType"])(normalizedStatus, rawPayType, raw.applicantType);
            return {
                ...raw,
                applicantMeta: typeof raw.applicantMeta === 'string' ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeLegacyGradeText"])(raw.applicantMeta) : '',
                status: normalizedStatus,
                payType,
                reviewNote: typeof raw.reviewNote === 'string' ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeLegacyGradeText"])(raw.reviewNote) : '',
                reviewedAt: typeof raw.reviewedAt === 'string' ? raw.reviewedAt : null,
                reviewedBy: typeof raw.reviewedBy === 'string' ? raw.reviewedBy : null
            };
        });
        const examMarks = Array.isArray(parsed.examMarks) ? parsed.examMarks.map((rec)=>({
                ...rec,
                className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(rec.className)
            })) : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_EXAM_MARKS"];
        const homeworkItems = Array.isArray(parsed.homeworkItems) ? parsed.homeworkItems.map((hw)=>({
                ...hw,
                className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(hw.className)
            })) : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_HOMEWORK_ITEMS"];
        const calendarEvents = Array.isArray(parsed.calendarEvents) ? parsed.calendarEvents : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_CALENDAR_EVENTS"];
        const lessonPlans = Array.isArray(parsed.lessonPlans) ? parsed.lessonPlans.map((lp)=>({
                ...lp,
                className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(lp.className)
            })) : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_LESSON_PLANS"];
        const seededDriverMap = new Map(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_DRIVERS"].map((d)=>[
                d.id,
                d
            ]));
        const rawDrivers = Array.isArray(parsed.drivers) ? parsed.drivers : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_DRIVERS"];
        const drivers = rawDrivers.map((raw)=>{
            const seeded = seededDriverMap.get(raw.id);
            const transportType = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeDriverTransportType"])(raw.transportType, raw.vanType);
            const vanType = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toLegacyVanType"])(transportType);
            const rawSalary = typeof raw.monthlySalary === 'number' && Number.isFinite(raw.monthlySalary) ? Math.max(0, Math.round(raw.monthlySalary)) : seeded?.monthlySalary;
            const monthlySalary = transportType === 'OUTSOURCED' ? 0 : typeof rawSalary === 'number' ? rawSalary : 0;
            return {
                ...raw,
                transportType,
                vanType,
                monthlySalary
            };
        });
        const feeSlips = Array.isArray(parsed.feeSlips) ? parsed.feeSlips.map((raw)=>{
            const campus = schools.find((s)=>s.id === raw.schoolId);
            const extraCharges = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeExtraCharges"])(raw.extraCharges);
            const lateFeeAmount = Math.max(0, Math.round(Number(raw.lateFeeAmount) || 0));
            const isLateFeeManualOverride = Boolean(raw.isLateFeeManualOverride);
            const totals = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["calculateFeeSlipTotals"])({
                tuitionFee: raw.tuitionFee,
                transportFee: raw.transportFee,
                otherCharges: raw.otherCharges,
                extraCharges,
                lateFeeAmount,
                discount: raw.discount,
                paidAmount: raw.paidAmount
            });
            const rawStatus = String(raw.status ?? 'UNPAID').toUpperCase();
            const requestedStatus = rawStatus === 'PAID' ? 'PAID' : rawStatus === 'PARTIAL' ? 'PARTIAL' : 'UNPAID';
            const resolved = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["resolveFeeSlipPaymentState"])(totals.netPayable, totals.paidAmount, requestedStatus);
            return {
                ...raw,
                campusName: raw.campusName || campus?.name || 'School Campus',
                className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(raw.className),
                tuitionFee: Math.max(0, Math.round(Number(raw.tuitionFee) || 0)),
                transportFee: Math.max(0, Math.round(Number(raw.transportFee) || 0)),
                otherCharges: Math.max(0, Math.round(Number(raw.otherCharges) || 0)),
                extraCharges: extraCharges.length > 0 ? extraCharges : undefined,
                lateFeeAmount,
                isLateFeeManualOverride: isLateFeeManualOverride ? true : undefined,
                discount: totals.discountAmount,
                paidAmount: resolved.paidAmount,
                status: resolved.status,
                paymentMethod: raw.paymentMethod
            };
        }) : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_FEE_SLIPS"];
        const rawCustomSubjects = parsed.customSubjectsBySchool;
        const customSubjectsBySchool = {};
        if (rawCustomSubjects && typeof rawCustomSubjects === 'object' && !Array.isArray(rawCustomSubjects)) {
            for (const [schoolId, list] of Object.entries(rawCustomSubjects)){
                if (Array.isArray(list)) {
                    const cleaned = [];
                    const seen = new Set();
                    for (const item of list){
                        if (typeof item !== 'string') continue;
                        const trimmed = item.trim().replace(/\s+/g, ' ');
                        const key = trimmed.toLowerCase();
                        if (trimmed && !seen.has(key)) {
                            seen.add(key);
                            cleaned.push(trimmed);
                        }
                    }
                    if (cleaned.length > 0) {
                        customSubjectsBySchool[schoolId] = cleaned;
                    }
                }
            }
        }
        const rawSubmissions = parsed.studentSubmissions;
        const studentSubmissions = {};
        if (rawSubmissions && typeof rawSubmissions === 'object' && !Array.isArray(rawSubmissions)) {
            for (const [key, item] of Object.entries(rawSubmissions)){
                if (item && typeof item === 'object' && typeof item.homeworkId === 'string' && typeof item.studentId === 'string' && typeof item.schoolId === 'string' && typeof item.fileName === 'string' && typeof item.dataUrl === 'string' && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$pdf$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isValidPdfDataUrl"])(item.dataUrl)) {
                    studentSubmissions[key] = item;
                }
            }
        }
        const driverPayslips = Array.isArray(parsed.driverPayslips) ? parsed.driverPayslips.filter((p)=>Boolean(p && typeof p.id === 'string' && typeof p.schoolId === 'string' && typeof p.driverId === 'string' && typeof p.payMonth === 'string')).map((p)=>{
            const baseSalary = Math.max(0, Math.round(Number(p.baseSalary) || 0));
            const medicalAllowance = Math.max(0, Math.round(Number(p.medicalAllowance) || 0));
            const bonus = Math.max(0, Math.round(Number(p.bonus) || 0));
            const pfDeduction = Math.max(0, Math.round(Number(p.pfDeduction) || 0));
            const deductions = Math.max(0, Math.round(Number(p.deductions) || 0));
            const unpaidLeaveDeduction = p.unpaidLeaveDeduction !== undefined ? Math.max(0, Math.round(Number(p.unpaidLeaveDeduction) || 0)) : undefined;
            return {
                ...p,
                baseSalary,
                medicalAllowance,
                bonus,
                pfDeduction,
                deductions,
                unpaidLeaveDays: p.unpaidLeaveDays !== undefined ? Math.max(0, Math.round(Number(p.unpaidLeaveDays) || 0)) : undefined,
                unpaidLeaveDeduction,
                netSalary: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["computePayslipNetPayable"])(baseSalary, bonus, deductions, unpaidLeaveDeduction ?? 0, medicalAllowance, pfDeduction),
                perDayRate: p.perDayRate !== undefined ? Math.max(0, Math.round(Number(p.perDayRate) || 0)) : undefined,
                daysInMonth: p.daysInMonth !== undefined ? Math.max(1, Math.round(Number(p.daysInMonth) || 30)) : undefined,
                unpaidLeaveNote: typeof p.unpaidLeaveNote === 'string' && p.unpaidLeaveNote.trim() ? p.unpaidLeaveNote.trim() : undefined,
                status: p.status === 'PAID' ? 'PAID' : 'PENDING'
            };
        }) : [];
        const staffPayslips = Array.isArray(parsed.staffPayslips) ? parsed.staffPayslips.filter((p)=>Boolean(p && typeof p.id === 'string' && typeof p.schoolId === 'string' && typeof p.staffId === 'string' && typeof p.payMonth === 'string')).map((p)=>{
            const baseSalary = Math.max(0, Math.round(Number(p.baseSalary) || 0));
            const medicalAllowance = Math.max(0, Math.round(Number(p.medicalAllowance) || 0));
            const bonus = Math.max(0, Math.round(Number(p.bonus) || 0));
            const pfDeduction = Math.max(0, Math.round(Number(p.pfDeduction) || 0));
            const deductions = Math.max(0, Math.round(Number(p.deductions) || 0));
            const unpaidLeaveDeduction = p.unpaidLeaveDeduction !== undefined ? Math.max(0, Math.round(Number(p.unpaidLeaveDeduction) || 0)) : undefined;
            return {
                ...p,
                baseSalary,
                medicalAllowance,
                bonus,
                pfDeduction,
                deductions,
                unpaidLeaveDays: p.unpaidLeaveDays !== undefined ? Math.max(0, Math.round(Number(p.unpaidLeaveDays) || 0)) : undefined,
                unpaidLeaveDeduction,
                netSalary: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["computePayslipNetPayable"])(baseSalary, bonus, deductions, unpaidLeaveDeduction ?? 0, medicalAllowance, pfDeduction),
                perDayRate: p.perDayRate !== undefined ? Math.max(0, Math.round(Number(p.perDayRate) || 0)) : undefined,
                daysInMonth: p.daysInMonth !== undefined ? Math.max(1, Math.round(Number(p.daysInMonth) || 30)) : undefined,
                unpaidLeaveNote: typeof p.unpaidLeaveNote === 'string' && p.unpaidLeaveNote.trim() ? p.unpaidLeaveNote.trim() : undefined,
                status: p.status === 'PAID' ? 'PAID' : 'PENDING'
            };
        }) : [];
        const classSectionsBySchool = hydrateClassSectionsBySchool({
            rawMap: parsed.classSectionsBySchool,
            schools: cleanedSchools,
            students,
            staffMembers,
            studentAttendance,
            examMarks,
            homeworkItems,
            lessonPlans,
            feeSlips
        });
        const staffRolesBySchool = hydrateStaffRolesBySchool({
            rawMap: parsed.staffRolesBySchool,
            schools: cleanedSchools,
            staffMembers
        });
        const bankAccountsBySchool = hydrateBankAccountsBySchool(parsed.bankAccountsBySchool, cleanedSchools);
        const lateFeePolicyBySchool = hydrateLateFeePolicyBySchool(parsed.lateFeePolicyBySchool, cleanedSchools);
        const leaveDeductionOverrides = {};
        if (parsed.leaveDeductionOverrides && typeof parsed.leaveDeductionOverrides === 'object' && !Array.isArray(parsed.leaveDeductionOverrides)) {
            for (const [k, v] of Object.entries(parsed.leaveDeductionOverrides)){
                const num = Number(v);
                if (typeof k === 'string' && k.includes(':') && Number.isFinite(num) && num >= 0) {
                    leaveDeductionOverrides[k] = Math.round(num);
                }
            }
        }
        return {
            authAccounts,
            currentUser,
            associateAdmins,
            schools: cleanedSchools,
            plans,
            tenantPayments,
            platformPaymentAccounts,
            activeSchoolId: enforcedActiveSchoolId,
            activeRole: enforcedActiveRole,
            linkedChildren,
            activeChildId,
            sidebarCollapsed: Boolean(parsed.sidebarCollapsed),
            staffMembers,
            students,
            employeeAttendance: reconciledEmployeeAttendance,
            studentAttendance,
            leaveRequests,
            examMarks,
            homeworkItems,
            calendarEvents,
            lessonPlans,
            drivers,
            driverPayslips,
            staffPayslips,
            leaveDeductionOverrides,
            feeSlips,
            bankAccountsBySchool,
            lateFeePolicyBySchool,
            customSubjectsBySchool,
            classSectionsBySchool,
            staffRolesBySchool,
            studentSubmissions
        };
    } catch  {
        return DEFAULT_STATE;
    }
}
const TenantContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])(undefined);
function TenantProvider({ children }) {
    _s();
    const [state, setState] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        "TenantProvider.useState": ()=>DEFAULT_STATE
    }["TenantProvider.useState"]);
    const [isHydrated, setIsHydrated] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const stateRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(state);
    stateRef.current = state;
    const [toast, setToast] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [billingModalOpen, setBillingModalOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [addChildModalOpen, setAddChildModalOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "TenantProvider.useEffect": ()=>{
            const hydrated = loadInitialState();
            const { records, updatedCount } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["reconcileAutoCheckOutAt5PM"])(hydrated.employeeAttendance);
            setState(updatedCount > 0 ? {
                ...hydrated,
                employeeAttendance: records
            } : hydrated);
            setIsHydrated(true);
        }
    }["TenantProvider.useEffect"], []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "TenantProvider.useEffect": ()=>{
            if (!isHydrated || ("TURBOPACK compile-time value", "object") === 'undefined') return;
            try {
                window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
            } catch  {
            // Ignore storage quota errors in restricted iframe environments
            }
        }
    }["TenantProvider.useEffect"], [
        state,
        isHydrated
    ]);
    // Idempotently reconcile open employee check-ins at 17:00 PKT and on date rollover
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "TenantProvider.useEffect": ()=>{
            if (!isHydrated || ("TURBOPACK compile-time value", "object") === 'undefined') return;
            const runReconcile = {
                "TenantProvider.useEffect.runReconcile": ()=>{
                    setState({
                        "TenantProvider.useEffect.runReconcile": (prev)=>{
                            const { records, updatedCount } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["reconcileAutoCheckOutAt5PM"])(prev.employeeAttendance);
                            return updatedCount > 0 ? {
                                ...prev,
                                employeeAttendance: records
                            } : prev;
                        }
                    }["TenantProvider.useEffect.runReconcile"]);
                }
            }["TenantProvider.useEffect.runReconcile"];
            runReconcile();
            const timer = window.setInterval(runReconcile, 60000);
            const onVisibilityOrFocus = {
                "TenantProvider.useEffect.onVisibilityOrFocus": ()=>{
                    if (typeof document === 'undefined' || document.visibilityState === 'visible') {
                        runReconcile();
                    }
                }
            }["TenantProvider.useEffect.onVisibilityOrFocus"];
            window.addEventListener('focus', onVisibilityOrFocus);
            if (typeof document !== 'undefined') {
                document.addEventListener('visibilitychange', onVisibilityOrFocus);
            }
            return ({
                "TenantProvider.useEffect": ()=>{
                    window.clearInterval(timer);
                    window.removeEventListener('focus', onVisibilityOrFocus);
                    if (typeof document !== 'undefined') {
                        document.removeEventListener('visibilitychange', onVisibilityOrFocus);
                    }
                }
            })["TenantProvider.useEffect"];
        }
    }["TenantProvider.useEffect"], [
        isHydrated
    ]);
    const dismissToast = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[dismissToast]": ()=>{
            setToast(null);
        }
    }["TenantProvider.useCallback[dismissToast]"], []);
    const showToast = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[showToast]": (message)=>{
            setToast({
                ...message,
                id: `toast-${Date.now()}`
            });
        }
    }["TenantProvider.useCallback[showToast]"], []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "TenantProvider.useEffect": ()=>{
            if (!toast || ("TURBOPACK compile-time value", "object") === 'undefined') return;
            const timer = window.setTimeout({
                "TenantProvider.useEffect.timer": ()=>{
                    setToast(null);
                }
            }["TenantProvider.useEffect.timer"], 8000);
            return ({
                "TenantProvider.useEffect": ()=>window.clearTimeout(timer)
            })["TenantProvider.useEffect"];
        }
    }["TenantProvider.useEffect"], [
        toast
    ]);
    const openBillingModal = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[openBillingModal]": ()=>setBillingModalOpen(true)
    }["TenantProvider.useCallback[openBillingModal]"], []);
    const closeBillingModal = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[closeBillingModal]": ()=>setBillingModalOpen(false)
    }["TenantProvider.useCallback[closeBillingModal]"], []);
    const openAddChildModal = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[openAddChildModal]": ()=>setAddChildModalOpen(true)
    }["TenantProvider.useCallback[openAddChildModal]"], []);
    const closeAddChildModal = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[closeAddChildModal]": ()=>setAddChildModalOpen(false)
    }["TenantProvider.useCallback[closeAddChildModal]"], []);
    const loginWithCredentials = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[loginWithCredentials]": (email, password)=>{
            const normalizedEmail = email.trim().toLowerCase();
            const resolvedEmail = normalizedEmail === 'parent@alhuda.edu.pk' || normalizedEmail === 'student@alhuda.edu.pk' ? 'zainab@alhuda.edu.pk' : normalizedEmail === 'superadmin@educore.io' ? 'superadmin@identity.pk' : normalizedEmail;
            const account = state.authAccounts.find({
                "TenantProvider.useCallback[loginWithCredentials].account": (acc)=>acc.email.toLowerCase() === resolvedEmail
            }["TenantProvider.useCallback[loginWithCredentials].account"]);
            if (!account || account.password !== password) {
                return {
                    ok: false,
                    error: 'Invalid Login ID / email or password. Verify your credentials or use one of the demo accounts.'
                };
            }
            const matchedAssociate = account.role === 'ASSOCIATE_ADMIN' ? state.associateAdmins.find({
                "TenantProvider.useCallback[loginWithCredentials]": (a)=>a.id === account.id || a.email.toLowerCase() === account.email.toLowerCase()
            }["TenantProvider.useCallback[loginWithCredentials]"]) : undefined;
            if (account.role === 'ASSOCIATE_ADMIN') {
                const effectiveActive = matchedAssociate ? matchedAssociate.isActive : account.isActive !== false;
                if (!effectiveActive) {
                    return {
                        ok: false,
                        error: 'Account deactivated: Your Associate Admin account has been deactivated by the Super Admin. Contact your platform owner to restore access.'
                    };
                }
            }
            const matchedStudent = account.role === 'STUDENT_PARENT' ? state.students.find({
                "TenantProvider.useCallback[loginWithCredentials]": (s)=>s.id === account.studentId
            }["TenantProvider.useCallback[loginWithCredentials]"]) ?? state.students.find({
                "TenantProvider.useCallback[loginWithCredentials]": (s)=>s.loginId.toLowerCase() === account.email.toLowerCase()
            }["TenantProvider.useCallback[loginWithCredentials]"]) : undefined;
            const resolvedSchoolId = account.role === 'ASSOCIATE_ADMIN' || account.role === 'SUPER_ADMIN' ? null : account.role === 'STUDENT_PARENT' ? matchedStudent?.schoolId ?? account.schoolId : account.schoolId;
            // Check suspended school guard for non-Super Admin / non-Associate Admin users
            if (account.role !== 'SUPER_ADMIN' && account.role !== 'ASSOCIATE_ADMIN' && resolvedSchoolId) {
                const assignedCampus = state.schools.find({
                    "TenantProvider.useCallback[loginWithCredentials].assignedCampus": (s)=>s.id === resolvedSchoolId
                }["TenantProvider.useCallback[loginWithCredentials].assignedCampus"]);
                if (assignedCampus && !assignedCampus.isActive) {
                    return {
                        ok: false,
                        error: `Access suspended: ${assignedCampus.name} is currently marked Suspended. Contact your Super Admin to restore access.`
                    };
                }
                if (assignedCampus?.parentSchoolId) {
                    const parentCampus = state.schools.find({
                        "TenantProvider.useCallback[loginWithCredentials].parentCampus": (s)=>s.id === assignedCampus.parentSchoolId
                    }["TenantProvider.useCallback[loginWithCredentials].parentCampus"]);
                    if (parentCampus && !parentCampus.isActive) {
                        return {
                            ok: false,
                            error: `Access suspended: Main school ${parentCampus.name} is currently suspended. Contact your Super Admin.`
                        };
                    }
                }
            }
            const matchedStaff = account.role === 'TEACHER' || account.role === 'STAFF_ADMIN' ? findStaffMemberForUser(account, state.staffMembers, resolvedSchoolId) : null;
            const sessionUser = {
                id: matchedAssociate?.id ?? account.id,
                name: matchedAssociate?.name ?? matchedStaff?.name ?? matchedStudent?.name ?? account.name,
                email: matchedAssociate?.email ?? account.email,
                role: account.role,
                schoolId: resolvedSchoolId,
                staffId: matchedStaff?.id ?? account.staffId,
                studentId: account.role === 'STUDENT_PARENT' ? matchedStudent?.id ?? account.studentId : undefined,
                ...account.role === 'ASSOCIATE_ADMIN' ? {
                    associatePermissions: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeAssociatePermissions"])(matchedAssociate?.permissions ?? account.associatePermissions),
                    isActive: true
                } : {},
                isDemoMaster: account.isDemoMaster
            };
            setState({
                "TenantProvider.useCallback[loginWithCredentials]": (prev)=>{
                    let nextSchoolId = prev.activeSchoolId;
                    if (sessionUser.role === 'STUDENT_PARENT') {
                        nextSchoolId = sessionUser.schoolId && prev.schools.some({
                            "TenantProvider.useCallback[loginWithCredentials]": (s)=>s.id === sessionUser.schoolId
                        }["TenantProvider.useCallback[loginWithCredentials]"]) ? sessionUser.schoolId : prev.schools[0].id;
                    } else if (sessionUser.schoolId && prev.schools.some({
                        "TenantProvider.useCallback[loginWithCredentials]": (s)=>s.id === sessionUser.schoolId
                    }["TenantProvider.useCallback[loginWithCredentials]"])) {
                        nextSchoolId = sessionUser.schoolId;
                    }
                    return {
                        ...prev,
                        currentUser: sessionUser,
                        activeRole: sessionUser.role,
                        activeSchoolId: nextSchoolId
                    };
                }
            }["TenantProvider.useCallback[loginWithCredentials]"]);
            const assignedCampusName = sessionUser.schoolId ? state.schools.find({
                "TenantProvider.useCallback[loginWithCredentials]": (s)=>s.id === sessionUser.schoolId
            }["TenantProvider.useCallback[loginWithCredentials]"])?.name ?? 'Campus' : 'All Platform Tenants';
            const displayRoleLabel = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getUserDisplayRoleLabel"])({
                role: sessionUser.role,
                staffMember: matchedStaff
            });
            setToast({
                id: `toast-${Date.now()}`,
                title: `Welcome back, ${sessionUser.name}`,
                description: `Signed in as ${displayRoleLabel} · ${assignedCampusName}.`,
                variant: 'success'
            });
            return {
                ok: true,
                user: sessionUser
            };
        }
    }["TenantProvider.useCallback[loginWithCredentials]"], [
        state.authAccounts,
        state.schools,
        state.staffMembers,
        state.students
    ]);
    const logout = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[logout]": ()=>{
            setState({
                "TenantProvider.useCallback[logout]": (prev)=>({
                        ...prev,
                        currentUser: null,
                        activeRole: 'SCHOOL_ADMIN'
                    })
            }["TenantProvider.useCallback[logout]"]);
            setBillingModalOpen(false);
            setAddChildModalOpen(false);
            setToast({
                id: `toast-${Date.now()}`,
                title: 'Signed out',
                description: 'Your session has been closed. Sign in with another role account anytime.',
                variant: 'info'
            });
        }
    }["TenantProvider.useCallback[logout]"], []);
    const exitSuperAdminPreview = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[exitSuperAdminPreview]": ()=>{
            setState({
                "TenantProvider.useCallback[exitSuperAdminPreview]": (prev)=>{
                    if (prev.currentUser?.role !== 'SUPER_ADMIN') return prev;
                    return {
                        ...prev,
                        activeRole: 'SUPER_ADMIN'
                    };
                }
            }["TenantProvider.useCallback[exitSuperAdminPreview]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: 'Returned to Super Admin view',
                description: 'Preview mode ended. Full platform governance restored.',
                variant: 'info'
            });
        }
    }["TenantProvider.useCallback[exitSuperAdminPreview]"], []);
    const setActiveSchoolId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[setActiveSchoolId]": (schoolId)=>{
            setState({
                "TenantProvider.useCallback[setActiveSchoolId]": (prev)=>{
                    const target = prev.schools.find({
                        "TenantProvider.useCallback[setActiveSchoolId].target": (s)=>s.id === schoolId
                    }["TenantProvider.useCallback[setActiveSchoolId].target"]);
                    if (!target) return prev;
                    const user = prev.currentUser;
                    // Strict campus isolation for authenticated non-Super Admin users
                    if (user && user.role !== 'SUPER_ADMIN') {
                        if (user.role === 'STUDENT_PARENT') {
                            // Individual student session is strictly locked to their enrolled school
                            if (user.schoolId && schoolId !== user.schoolId) return prev;
                        } else if (user.role === 'SCHOOL_ADMIN' && user.schoolId) {
                            const assigned = prev.schools.find({
                                "TenantProvider.useCallback[setActiveSchoolId].assigned": (s)=>s.id === user.schoolId
                            }["TenantProvider.useCallback[setActiveSchoolId].assigned"]);
                            // Main School Admin may inspect their own Main School or their own Level 2 Branches;
                            // Branch Admin is strictly locked to their own Branch campus.
                            const isAllowed = schoolId === user.schoolId || assigned && assigned.parentSchoolId === null && target.parentSchoolId === assigned.id;
                            if (!isAllowed) return prev;
                        } else if (user.schoolId && schoolId !== user.schoolId) {
                            return prev;
                        }
                    }
                    return {
                        ...prev,
                        activeSchoolId: schoolId
                    };
                }
            }["TenantProvider.useCallback[setActiveSchoolId]"]);
        }
    }["TenantProvider.useCallback[setActiveSchoolId]"], []);
    const setActiveRole = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[setActiveRole]": (role)=>{
            setState({
                "TenantProvider.useCallback[setActiveRole]": (prev)=>{
                    // Role switching / impersonation is disabled for authenticated sessions (including SUPER_ADMIN)
                    if (prev.currentUser) {
                        return prev;
                    }
                    return {
                        ...prev,
                        activeRole: role
                    };
                }
            }["TenantProvider.useCallback[setActiveRole]"]);
        }
    }["TenantProvider.useCallback[setActiveRole]"], []);
    const setActiveChildId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[setActiveChildId]": (childId, syncCampus = false)=>{
            setState({
                "TenantProvider.useCallback[setActiveChildId]": (prev)=>{
                    const target = prev.linkedChildren.find({
                        "TenantProvider.useCallback[setActiveChildId].target": (c)=>c.id === childId
                    }["TenantProvider.useCallback[setActiveChildId].target"]);
                    if (!target) return prev;
                    const nextSchoolId = syncCampus && prev.schools.some({
                        "TenantProvider.useCallback[setActiveChildId]": (s)=>s.id === target.schoolId
                    }["TenantProvider.useCallback[setActiveChildId]"]) ? target.schoolId : prev.activeSchoolId;
                    return {
                        ...prev,
                        activeChildId: childId,
                        activeSchoolId: nextSchoolId
                    };
                }
            }["TenantProvider.useCallback[setActiveChildId]"]);
        }
    }["TenantProvider.useCallback[setActiveChildId]"], []);
    const linkChild = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[linkChild]": (input)=>{
            const trimmedName = input.fullName.trim();
            const trimmedRoll = input.rollNumber.trim().toUpperCase();
            const trimmedParent = input.parentName.trim();
            if (!trimmedName || !trimmedRoll || !input.schoolId) return null;
            let linkedResult = null;
            let duplicateFound = false;
            let campusName = '';
            setState({
                "TenantProvider.useCallback[linkChild]": (prev)=>{
                    const campus = prev.schools.find({
                        "TenantProvider.useCallback[linkChild].campus": (s)=>s.id === input.schoolId
                    }["TenantProvider.useCallback[linkChild].campus"]);
                    campusName = campus?.name ?? 'Selected Campus';
                    const alreadyLinked = prev.linkedChildren.some({
                        "TenantProvider.useCallback[linkChild].alreadyLinked": (c)=>input.existingStudentId && c.id === input.existingStudentId || c.rollNumber.toLowerCase() === trimmedRoll.toLowerCase() && c.schoolId === input.schoolId
                    }["TenantProvider.useCallback[linkChild].alreadyLinked"]);
                    if (alreadyLinked) {
                        duplicateFound = true;
                        return prev;
                    }
                    const matchedStudent = input.existingStudentId ? prev.students.find({
                        "TenantProvider.useCallback[linkChild]": (s)=>s.id === input.existingStudentId
                    }["TenantProvider.useCallback[linkChild]"]) : prev.students.find({
                        "TenantProvider.useCallback[linkChild]": (s)=>s.schoolId === input.schoolId && s.admissionNo.toLowerCase() === trimmedRoll.toLowerCase()
                    }["TenantProvider.useCallback[linkChild]"]);
                    const childId = matchedStudent?.id ?? `child-${Date.now()}`;
                    const campusTeacher = prev.staffMembers.find({
                        "TenantProvider.useCallback[linkChild]": (stf)=>stf.schoolId === input.schoolId && stf.roleTitle === 'Teacher'
                    }["TenantProvider.useCallback[linkChild]"])?.name ?? campus?.adminName ?? 'Class Faculty';
                    const nextChild = {
                        id: childId,
                        fullName: matchedStudent?.name ?? trimmedName,
                        rollNumber: matchedStudent?.admissionNo ?? trimmedRoll,
                        grade: matchedStudent?.className ?? input.grade,
                        section: matchedStudent?.section ?? input.section,
                        schoolId: input.schoolId,
                        parentName: trimmedParent || matchedStudent?.parentName || 'Tariq Javed',
                        attendanceRate: 96.0,
                        averageGrade: '—',
                        pendingHomeworkCount: 0,
                        upcomingExam: 'Upcoming Term Assessment',
                        classTeacher: campusTeacher
                    };
                    const nextStudents = matchedStudent ? prev.students : [
                        {
                            id: childId,
                            schoolId: input.schoolId,
                            admissionNo: trimmedRoll,
                            name: trimmedName,
                            className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(input.grade),
                            section: input.section,
                            parentName: trimmedParent || 'Tariq Javed',
                            parentEmail: 'tariq.javed@parent.edu',
                            monthlyFee: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getDefaultStudentMonthlyFee"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(input.grade)),
                            loginId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["suggestStudentLoginId"])(trimmedName, trimmedRoll, campus, prev.students.map({
                                "TenantProvider.useCallback[linkChild]": (s)=>s.loginId
                            }["TenantProvider.useCallback[linkChild]"])),
                            password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
                            status: 'Active'
                        },
                        ...prev.students
                    ];
                    const nextSchools = matchedStudent ? prev.schools : prev.schools.map({
                        "TenantProvider.useCallback[linkChild]": (s)=>s.id === input.schoolId ? {
                                ...s,
                                stats: {
                                    ...s.stats,
                                    studentsCount: s.stats.studentsCount + 1
                                }
                            } : s
                    }["TenantProvider.useCallback[linkChild]"]);
                    linkedResult = nextChild;
                    return {
                        ...prev,
                        schools: nextSchools,
                        students: nextStudents,
                        linkedChildren: [
                            ...prev.linkedChildren,
                            nextChild
                        ],
                        activeChildId: nextChild.id,
                        activeSchoolId: nextChild.schoolId
                    };
                }
            }["TenantProvider.useCallback[linkChild]"]);
            if (duplicateFound) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: 'Student profile already linked',
                    description: `${trimmedName} (${trimmedRoll}) is already linked to this Student portal.`,
                    variant: 'warning'
                });
                return null;
            }
            if (linkedResult) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: `${trimmedName} linked to portal`,
                    description: `Switched active view to ${trimmedName} (${input.grade} · ${input.section}) at ${campusName}.`,
                    variant: 'success'
                });
            }
            return linkedResult;
        }
    }["TenantProvider.useCallback[linkChild]"], []);
    const setSidebarCollapsed = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[setSidebarCollapsed]": (collapsed)=>{
            setState({
                "TenantProvider.useCallback[setSidebarCollapsed]": (prev)=>({
                        ...prev,
                        sidebarCollapsed: collapsed
                    })
            }["TenantProvider.useCallback[setSidebarCollapsed]"]);
        }
    }["TenantProvider.useCallback[setSidebarCollapsed]"], []);
    const registerMainSchool = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[registerMainSchool]": (input, options)=>{
            const switchToSchool = options?.switchToSchool ?? true;
            const switchToSchoolAdmin = options?.switchToSchoolAdmin ?? true;
            const autoLogin = options?.autoLogin ?? switchToSchoolAdmin;
            const now = new Date();
            const trialEnd = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
            const normalizedCode = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["slugifySchoolCode"])(input.code || input.name) || `school-${Date.now()}`;
            const normalizedEmail = input.adminEmail.trim().toLowerCase();
            const assignedPassword = input.password?.trim() || __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"];
            const newSchool = {
                id: `sch-${Date.now()}`,
                name: input.name.trim(),
                code: normalizedCode,
                city: input.city.trim(),
                parentSchoolId: null,
                adminName: input.adminName.trim(),
                adminEmail: normalizedEmail,
                phone: input.phone.trim(),
                trialStartsAt: now.toISOString(),
                trialEndsAt: trialEnd.toISOString(),
                subscriptionStatus: 'trial',
                planName: '7-Day Free Trial',
                isActive: true,
                stats: {
                    studentsCount: 0,
                    staffCount: 0,
                    classesCount: 0
                }
            };
            // School creator is strictly a Principal / School Owner (SCHOOL_ADMIN), NOT an HR employee.
            const newAdminAccount = {
                id: `usr-${Date.now()}`,
                name: newSchool.adminName,
                email: normalizedEmail,
                password: assignedPassword,
                role: 'SCHOOL_ADMIN',
                schoolId: newSchool.id,
                demoLabel: `${newSchool.name} Principal`,
                demoDescription: `${newSchool.city} · Principal / School Owner (7-Day Trial)`
            };
            const newSessionUser = {
                id: newAdminAccount.id,
                name: newAdminAccount.name,
                email: newAdminAccount.email,
                role: newAdminAccount.role,
                schoolId: newAdminAccount.schoolId
            };
            setState({
                "TenantProvider.useCallback[registerMainSchool]": (prev)=>({
                        ...prev,
                        schools: [
                            newSchool,
                            ...prev.schools
                        ],
                        authAccounts: [
                            newAdminAccount,
                            ...prev.authAccounts.filter({
                                "TenantProvider.useCallback[registerMainSchool]": (acc)=>acc.email.toLowerCase() !== normalizedEmail
                            }["TenantProvider.useCallback[registerMainSchool]"])
                        ],
                        staffRolesBySchool: {
                            ...prev.staffRolesBySchool,
                            [newSchool.id]: [
                                ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_STAFF_ROLES"]
                            ]
                        },
                        currentUser: autoLogin ? newSessionUser : prev.currentUser,
                        activeSchoolId: switchToSchool ? newSchool.id : prev.activeSchoolId,
                        activeRole: switchToSchoolAdmin ? 'SCHOOL_ADMIN' : prev.activeRole
                    })
            }["TenantProvider.useCallback[registerMainSchool]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: `${newSchool.name} is live on a 7-day free trial`,
                description: `Principal / School Owner login saved (${normalizedEmail}). Starts fresh with 0 staff and 0 students.`,
                variant: 'success'
            });
            return newSchool;
        }
    }["TenantProvider.useCallback[registerMainSchool]"], []);
    const addBranchSchool = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[addBranchSchool]": (input)=>{
            const current = stateRef.current;
            const parent = current.schools.find({
                "TenantProvider.useCallback[addBranchSchool].parent": (s)=>s.id === input.parentSchoolId
            }["TenantProvider.useCallback[addBranchSchool].parent"]);
            if (!parent) {
                const error = 'Parent Main School not found.';
                setToast({
                    id: `toast-${Date.now()}`,
                    title: 'Cannot create branch',
                    description: error,
                    variant: 'warning'
                });
                return {
                    ok: false,
                    error
                };
            }
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canCreateBranch"])(parent)) {
                const error = 'Branch campuses cannot create sub-branches under the 2-level hierarchy policy.';
                setToast({
                    id: `toast-${Date.now()}`,
                    title: 'Branch creation locked',
                    description: error,
                    variant: 'warning'
                });
                return {
                    ok: false,
                    error
                };
            }
            // Strict subscription-plan branch limit guard (0 branches on Single & Growth Campus)
            const allowance = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getSchoolBranchAllowance"])(parent, current.plans, current.schools);
            if (!allowance.allowed) {
                const error = allowance.errorMessage || 'Branch creation requires the Premium Multi-Branch plan.';
                setToast({
                    id: `toast-${Date.now()}`,
                    title: 'Upgrade required to add branches',
                    description: error,
                    variant: 'warning'
                });
                return {
                    ok: false,
                    error
                };
            }
            const normalizedEmail = input.adminEmail.trim().toLowerCase();
            const branchPassword = input.adminPassword?.trim() || __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"];
            const nowTs = Date.now();
            const normalizedCode = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["slugifySchoolCode"])(input.code || `${parent.code}-${input.name}`) || `branch-${nowTs}`;
            const newBranch = {
                id: `br-${nowTs}`,
                name: input.name.trim(),
                code: normalizedCode,
                city: input.city.trim(),
                parentSchoolId: parent.id,
                adminName: input.adminName.trim(),
                adminEmail: normalizedEmail,
                phone: input.phone.trim(),
                trialStartsAt: parent.trialStartsAt,
                trialEndsAt: parent.trialEndsAt,
                subscriptionStatus: parent.subscriptionStatus,
                planId: parent.planId,
                planName: parent.planName,
                billingCycle: parent.billingCycle,
                isActive: true,
                stats: {
                    studentsCount: 0,
                    staffCount: 0,
                    classesCount: 0
                }
            };
            // Branch creator/principal is strictly a SCHOOL_ADMIN account, NOT an HR employee.
            const branchAdminAccount = {
                id: `usr-br-${nowTs}`,
                name: newBranch.adminName,
                email: normalizedEmail,
                password: branchPassword,
                role: 'SCHOOL_ADMIN',
                schoolId: newBranch.id,
                demoLabel: `${newBranch.name} Principal`,
                demoDescription: `Branch Principal · Level 2 Branch of ${parent.name}`
            };
            let blockedError = null;
            setState({
                "TenantProvider.useCallback[addBranchSchool]": (prev)=>{
                    const liveParent = prev.schools.find({
                        "TenantProvider.useCallback[addBranchSchool].liveParent": (s)=>s.id === input.parentSchoolId
                    }["TenantProvider.useCallback[addBranchSchool].liveParent"]);
                    if (!liveParent || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canCreateBranch"])(liveParent)) {
                        blockedError = 'Branch campuses cannot create sub-branches under the 2-level hierarchy policy.';
                        return prev;
                    }
                    const liveAllowance = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getSchoolBranchAllowance"])(liveParent, prev.plans, prev.schools);
                    if (!liveAllowance.allowed) {
                        blockedError = liveAllowance.errorMessage || 'Branch creation requires the Premium Multi-Branch plan.';
                        return prev;
                    }
                    return {
                        ...prev,
                        schools: [
                            ...prev.schools,
                            newBranch
                        ],
                        authAccounts: [
                            branchAdminAccount,
                            ...prev.authAccounts.filter({
                                "TenantProvider.useCallback[addBranchSchool]": (acc)=>acc.email.toLowerCase() !== normalizedEmail
                            }["TenantProvider.useCallback[addBranchSchool]"])
                        ],
                        staffRolesBySchool: {
                            ...prev.staffRolesBySchool,
                            [newBranch.id]: [
                                ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_STAFF_ROLES"]
                            ]
                        }
                    };
                }
            }["TenantProvider.useCallback[addBranchSchool]"]);
            if (blockedError) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: 'Upgrade required to add branches',
                    description: blockedError,
                    variant: 'warning'
                });
                return {
                    ok: false,
                    error: blockedError
                };
            }
            setToast({
                id: `toast-${Date.now()}`,
                title: `Branch "${input.name.trim()}" created under ${parent.name}`,
                description: `Branch Principal login provisioned: ${normalizedEmail} / ${branchPassword}. Starts fresh with 0 staff and 0 students.`,
                variant: 'success'
            });
            return {
                ok: true,
                branch: newBranch
            };
        }
    }["TenantProvider.useCallback[addBranchSchool]"], []);
    const toggleSchoolActiveStatus = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[toggleSchoolActiveStatus]": (schoolId)=>{
            let targetName = '';
            let nextActive = true;
            setState({
                "TenantProvider.useCallback[toggleSchoolActiveStatus]": (prev)=>{
                    const target = prev.schools.find({
                        "TenantProvider.useCallback[toggleSchoolActiveStatus].target": (s)=>s.id === schoolId
                    }["TenantProvider.useCallback[toggleSchoolActiveStatus].target"]);
                    if (!target) return prev;
                    targetName = target.name;
                    nextActive = !target.isActive;
                    return {
                        ...prev,
                        schools: prev.schools.map({
                            "TenantProvider.useCallback[toggleSchoolActiveStatus]": (s)=>s.id === schoolId ? {
                                    ...s,
                                    isActive: nextActive
                                } : s
                        }["TenantProvider.useCallback[toggleSchoolActiveStatus]"])
                    };
                }
            }["TenantProvider.useCallback[toggleSchoolActiveStatus]"]);
            if (targetName) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: `${targetName} ${nextActive ? 'activated' : 'suspended'}`,
                    description: nextActive ? 'Campus workspace access has been restored.' : 'Campus status is now marked as Suspended in the platform directory.',
                    variant: nextActive ? 'success' : 'warning'
                });
            }
        }
    }["TenantProvider.useCallback[toggleSchoolActiveStatus]"], []);
    const requireSuperAdmin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[requireSuperAdmin]": (actionLabel)=>{
            if (state.activeRole === 'SUPER_ADMIN' && state.currentUser?.role === 'SUPER_ADMIN') {
                return true;
            }
            setToast({
                id: `toast-${Date.now()}`,
                title: 'Super Admin access required',
                description: `Only Platform Super Admin can ${actionLabel}.`,
                variant: 'warning'
            });
            return false;
        }
    }["TenantProvider.useCallback[requireSuperAdmin]"], [
        state.activeRole,
        state.currentUser?.role
    ]);
    const requireSuperAdminOrPermission = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[requireSuperAdminOrPermission]": (permissionKey, actionLabel)=>{
            if (state.activeRole === 'SUPER_ADMIN' && state.currentUser?.role === 'SUPER_ADMIN') {
                return true;
            }
            if (state.activeRole === 'ASSOCIATE_ADMIN' && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["hasAssociatePermission"])(state.currentUser, permissionKey)) {
                return true;
            }
            setToast({
                id: `toast-${Date.now()}`,
                title: 'Permission required',
                description: `You do not have access to ${actionLabel}.`,
                variant: 'warning'
            });
            return false;
        }
    }["TenantProvider.useCallback[requireSuperAdminOrPermission]"], [
        state.activeRole,
        state.currentUser
    ]);
    const canRoleOrPermission = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[canRoleOrPermission]": (prev, permissionKey)=>{
            if (prev.activeRole === 'SUPER_ADMIN' && prev.currentUser?.role === 'SUPER_ADMIN') {
                return true;
            }
            if (prev.activeRole === 'ASSOCIATE_ADMIN') {
                const assoc = prev.associateAdmins.find({
                    "TenantProvider.useCallback[canRoleOrPermission].assoc": (a)=>a.id === prev.currentUser?.id || a.email.toLowerCase() === prev.currentUser?.email.toLowerCase()
                }["TenantProvider.useCallback[canRoleOrPermission].assoc"]);
                if (assoc) {
                    return assoc.isActive && assoc.permissions.includes(permissionKey);
                }
                return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["hasAssociatePermission"])(prev.currentUser, permissionKey);
            }
            return false;
        }
    }["TenantProvider.useCallback[canRoleOrPermission]"], []);
    const activateSubscriptionPlan = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[activateSubscriptionPlan]": (schoolId, planId, billingCycle)=>{
            if (!requireSuperAdmin('directly activate or override a subscription plan')) return;
            let activatedPlanName = '';
            let targetName = '';
            setState({
                "TenantProvider.useCallback[activateSubscriptionPlan]": (prev)=>{
                    if (prev.activeRole !== 'SUPER_ADMIN') return prev;
                    const plan = prev.plans.find({
                        "TenantProvider.useCallback[activateSubscriptionPlan].plan": (p)=>p.id === planId
                    }["TenantProvider.useCallback[activateSubscriptionPlan].plan"]);
                    const target = prev.schools.find({
                        "TenantProvider.useCallback[activateSubscriptionPlan].target": (s)=>s.id === schoolId
                    }["TenantProvider.useCallback[activateSubscriptionPlan].target"]);
                    if (!plan || !target) return prev;
                    activatedPlanName = plan.name;
                    targetName = target.name;
                    const rootMainId = target.parentSchoolId === null ? target.id : target.parentSchoolId;
                    return {
                        ...prev,
                        schools: prev.schools.map({
                            "TenantProvider.useCallback[activateSubscriptionPlan]": (s)=>{
                                if (s.id === target.id || s.id === rootMainId || s.parentSchoolId === rootMainId) {
                                    return {
                                        ...s,
                                        subscriptionStatus: 'active',
                                        planId: plan.id,
                                        planName: plan.name,
                                        billingCycle,
                                        subscriptionExpiresAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$subscription$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["computeExtendedSubscriptionExpiryIso"])(s.subscriptionExpiresAt, billingCycle),
                                        customMonthlyFee: null,
                                        isActive: true
                                    };
                                }
                                return s;
                            }
                        }["TenantProvider.useCallback[activateSubscriptionPlan]"])
                    };
                }
            }["TenantProvider.useCallback[activateSubscriptionPlan]"]);
            if (activatedPlanName) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: `${activatedPlanName} plan activated`,
                    description: `${targetName || 'Campus'} is now on the ${activatedPlanName} (${billingCycle === 'yearly' ? 'Yearly · 20% off' : 'Monthly'}) subscription.`,
                    variant: 'success'
                });
            }
        }
    }["TenantProvider.useCallback[activateSubscriptionPlan]"], [
        requireSuperAdmin
    ]);
    const markTrialExpired = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[markTrialExpired]": (schoolId, silent = false)=>{
            if (state.activeRole !== 'SUPER_ADMIN') {
                if (!silent) {
                    requireSuperAdmin('expire a campus trial');
                }
                return;
            }
            const expiredIso = new Date(Date.now() - 1000).toISOString();
            let targetName = '';
            setState({
                "TenantProvider.useCallback[markTrialExpired]": (prev)=>{
                    if (prev.activeRole !== 'SUPER_ADMIN') return prev;
                    const target = prev.schools.find({
                        "TenantProvider.useCallback[markTrialExpired].target": (s)=>s.id === schoolId
                    }["TenantProvider.useCallback[markTrialExpired].target"]);
                    if (!target) return prev;
                    if (target.subscriptionStatus === 'expired' && silent) return prev;
                    targetName = target.name;
                    const rootMainId = target.parentSchoolId === null ? target.id : target.parentSchoolId;
                    return {
                        ...prev,
                        schools: prev.schools.map({
                            "TenantProvider.useCallback[markTrialExpired]": (s)=>{
                                if (s.id === target.id || s.id === rootMainId || s.parentSchoolId === rootMainId) {
                                    return {
                                        ...s,
                                        subscriptionStatus: 'expired',
                                        trialEndsAt: expiredIso,
                                        planName: '7-Day Free Trial (Expired)'
                                    };
                                }
                                return s;
                            }
                        }["TenantProvider.useCallback[markTrialExpired]"])
                    };
                }
            }["TenantProvider.useCallback[markTrialExpired]"]);
            if (!silent && targetName) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: `Trial expired for ${targetName}`,
                    description: 'Select a Subscription Plan to restore full campus operations.',
                    variant: 'warning'
                });
            }
        }
    }["TenantProvider.useCallback[markTrialExpired]"], [
        state.activeRole,
        requireSuperAdmin
    ]);
    const resetSchoolTrial = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[resetSchoolTrial]": (schoolId)=>{
            if (!requireSuperAdmin('reset a campus 7-day trial')) return;
            const now = new Date();
            const trialEnd = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
            let targetName = '';
            setState({
                "TenantProvider.useCallback[resetSchoolTrial]": (prev)=>{
                    if (prev.activeRole !== 'SUPER_ADMIN') return prev;
                    const target = prev.schools.find({
                        "TenantProvider.useCallback[resetSchoolTrial].target": (s)=>s.id === schoolId
                    }["TenantProvider.useCallback[resetSchoolTrial].target"]);
                    if (!target) return prev;
                    targetName = target.name;
                    const rootMainId = target.parentSchoolId === null ? target.id : target.parentSchoolId;
                    return {
                        ...prev,
                        schools: prev.schools.map({
                            "TenantProvider.useCallback[resetSchoolTrial]": (s)=>{
                                if (s.id === target.id || s.id === rootMainId || s.parentSchoolId === rootMainId) {
                                    return {
                                        ...s,
                                        subscriptionStatus: 'trial',
                                        trialStartsAt: now.toISOString(),
                                        trialEndsAt: trialEnd.toISOString(),
                                        planName: '7-Day Free Trial',
                                        billingCycle: undefined
                                    };
                                }
                                return s;
                            }
                        }["TenantProvider.useCallback[resetSchoolTrial]"])
                    };
                }
            }["TenantProvider.useCallback[resetSchoolTrial]"]);
            if (targetName) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: `7-day trial reset for ${targetName}`,
                    description: 'Live countdown timer restarted with 7 full days remaining.',
                    variant: 'info'
                });
            }
        }
    }["TenantProvider.useCallback[resetSchoolTrial]"], [
        requireSuperAdmin
    ]);
    const extendSchoolTrial = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[extendSchoolTrial]": (schoolId, days = 7)=>{
            if (!requireSuperAdmin('extend a campus trial')) return;
            const extensionDays = Math.max(1, Math.round(days));
            let targetName = '';
            let nextEndIso = '';
            setState({
                "TenantProvider.useCallback[extendSchoolTrial]": (prev)=>{
                    if (prev.activeRole !== 'SUPER_ADMIN') return prev;
                    const target = prev.schools.find({
                        "TenantProvider.useCallback[extendSchoolTrial].target": (s)=>s.id === schoolId
                    }["TenantProvider.useCallback[extendSchoolTrial].target"]);
                    if (!target) return prev;
                    targetName = target.name;
                    const baseMs = Math.max(Date.now(), new Date(target.trialEndsAt).getTime());
                    nextEndIso = new Date(baseMs + extensionDays * 24 * 60 * 60 * 1000).toISOString();
                    return {
                        ...prev,
                        schools: prev.schools.map({
                            "TenantProvider.useCallback[extendSchoolTrial]": (s)=>s.id === schoolId ? {
                                    ...s,
                                    subscriptionStatus: 'trial',
                                    trialEndsAt: nextEndIso,
                                    isActive: true,
                                    planName: s.planName.includes('Expired') ? '7-Day Free Trial' : s.planName
                                } : s
                        }["TenantProvider.useCallback[extendSchoolTrial]"])
                    };
                }
            }["TenantProvider.useCallback[extendSchoolTrial]"]);
            if (targetName) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: `Extended trial (+${extensionDays} days)`,
                    description: `${targetName} trial window extended through ${nextEndIso.slice(0, 10)}.`,
                    variant: 'success'
                });
            }
        }
    }["TenantProvider.useCallback[extendSchoolTrial]"], [
        requireSuperAdmin
    ]);
    const buildPlanRecord = (id, input)=>{
        const monthlyPrice = Math.max(0, Math.round(Number(input.monthlyPrice) || 0));
        const yearlyMonthlyPrice = Math.max(0, Math.round(monthlyPrice * 0.8));
        const maxStudents = input.maxStudents === null ? null : Math.max(1, Math.round(input.maxStudents));
        const maxStaff = input.maxStaff === null ? null : Math.max(1, Math.round(input.maxStaff));
        const maxBranches = input.multiBranchEnabled ? input.maxBranches === null ? null : Math.max(1, Math.round(input.maxBranches)) : 0;
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizePlanBranchLimits"])({
            id,
            code: input.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '-') || `PLAN-${Date.now()}`,
            name: input.name.trim(),
            audience: input.audience.trim() || 'For modern educational campuses',
            description: input.description.trim(),
            monthlyPrice,
            yearlyMonthlyPrice,
            trialDays: Math.max(0, Math.round(Number(input.trialDays) || 0)),
            maxStudents,
            maxStaff,
            maxBranches,
            maxStudentsLabel: maxStudents === null ? 'Unlimited' : `Up to ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatNumber"])(maxStudents)}`,
            maxStaffLabel: maxStaff === null ? 'Unlimited' : `Up to ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatNumber"])(maxStaff)}`,
            branchAllowanceLabel: !input.multiBranchEnabled ? 'Single Campus Only — 0 Branches' : maxBranches === null ? 'Multi-Branch Enabled (Unlimited Branches)' : `Multi-Branch Enabled (Up to ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatNumber"])(maxBranches)} Branches)`,
            multiBranchEnabled: input.multiBranchEnabled,
            allowBranches: input.multiBranchEnabled,
            fullWebsiteAccess: input.fullWebsiteAccess,
            isActive: input.isActive,
            recommended: input.recommended,
            includedModules: Array.from(new Set(input.includedModules)),
            features: input.features.map((f)=>f.trim()).filter(Boolean)
        });
    };
    const createPlan = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[createPlan]": (input)=>{
            if (!requireSuperAdminOrPermission('subscription_plans', 'create subscription plans')) return null;
            const slugBase = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["slugifySchoolCode"])(input.code || input.name) || 'custom-plan';
            const newId = `${slugBase}-${Date.now().toString().slice(-4)}`;
            const newPlan = buildPlanRecord(newId, input);
            setState({
                "TenantProvider.useCallback[createPlan]": (prev)=>{
                    if (!canRoleOrPermission(prev, 'subscription_plans')) return prev;
                    return {
                        ...prev,
                        plans: [
                            ...newPlan.recommended ? prev.plans.map({
                                "TenantProvider.useCallback[createPlan]": (p)=>({
                                        ...p,
                                        recommended: false
                                    })
                            }["TenantProvider.useCallback[createPlan]"]) : prev.plans,
                            newPlan
                        ]
                    };
                }
            }["TenantProvider.useCallback[createPlan]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: `Created plan "${newPlan.name}"`,
                description: `${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatPKR"])(newPlan.monthlyPrice)}/mo · ${newPlan.includedModules.length} modules · Persisted to platform catalog.`,
                variant: 'success'
            });
            return newPlan;
        }
    }["TenantProvider.useCallback[createPlan]"], [
        requireSuperAdminOrPermission,
        canRoleOrPermission
    ]);
    const updatePlan = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[updatePlan]": (planId, input)=>{
            if (!requireSuperAdminOrPermission('subscription_plans', 'edit subscription plans')) return;
            const updatedPlan = buildPlanRecord(planId, input);
            let found = false;
            setState({
                "TenantProvider.useCallback[updatePlan]": (prev)=>{
                    if (!canRoleOrPermission(prev, 'subscription_plans')) return prev;
                    if (!prev.plans.some({
                        "TenantProvider.useCallback[updatePlan]": (p)=>p.id === planId
                    }["TenantProvider.useCallback[updatePlan]"])) return prev;
                    found = true;
                    return {
                        ...prev,
                        plans: prev.plans.map({
                            "TenantProvider.useCallback[updatePlan]": (p)=>{
                                if (p.id === planId) return updatedPlan;
                                return updatedPlan.recommended ? {
                                    ...p,
                                    recommended: false
                                } : p;
                            }
                        }["TenantProvider.useCallback[updatePlan]"]),
                        schools: prev.schools.map({
                            "TenantProvider.useCallback[updatePlan]": (s)=>s.planId === planId ? {
                                    ...s,
                                    planName: updatedPlan.name
                                } : s
                        }["TenantProvider.useCallback[updatePlan]"])
                    };
                }
            }["TenantProvider.useCallback[updatePlan]"]);
            if (found) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: `Updated "${updatedPlan.name}" plan`,
                    description: `Pricing (${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatPKR"])(updatedPlan.monthlyPrice)}/mo), capacity quotas, and module entitlements saved.`,
                    variant: 'success'
                });
            }
        }
    }["TenantProvider.useCallback[updatePlan]"], [
        requireSuperAdminOrPermission,
        canRoleOrPermission
    ]);
    const deletePlan = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[deletePlan]": (planId)=>{
            if (!requireSuperAdminOrPermission('subscription_plans', 'delete subscription plans')) {
                return {
                    ok: false,
                    error: 'You do not have permission to delete subscription plans.'
                };
            }
            const target = state.plans.find({
                "TenantProvider.useCallback[deletePlan].target": (p)=>p.id === planId
            }["TenantProvider.useCallback[deletePlan].target"]);
            if (!target) {
                return {
                    ok: false,
                    error: 'Selected subscription plan was not found.'
                };
            }
            if (state.plans.length <= 1) {
                const error = 'At least one subscription plan must remain in the platform catalog.';
                setToast({
                    id: `toast-${Date.now()}`,
                    title: 'Cannot delete last plan',
                    description: error,
                    variant: 'warning'
                });
                return {
                    ok: false,
                    error
                };
            }
            const campusesUsingPlan = state.schools.filter({
                "TenantProvider.useCallback[deletePlan].campusesUsingPlan": (s)=>s.planId === planId || (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["resolveSchoolPlan"])(s, state.plans)?.id === planId
            }["TenantProvider.useCallback[deletePlan].campusesUsingPlan"]);
            if (campusesUsingPlan.length > 0) {
                const error = `Cannot delete "${target.name}" while ${campusesUsingPlan.length} campus(es) reference it. Archive the plan instead.`;
                setToast({
                    id: `toast-${Date.now()}`,
                    title: 'Plan is currently in use',
                    description: error,
                    variant: 'warning'
                });
                return {
                    ok: false,
                    error
                };
            }
            setState({
                "TenantProvider.useCallback[deletePlan]": (prev)=>{
                    if (!canRoleOrPermission(prev, 'subscription_plans')) return prev;
                    return {
                        ...prev,
                        plans: prev.plans.filter({
                            "TenantProvider.useCallback[deletePlan]": (p)=>p.id !== planId
                        }["TenantProvider.useCallback[deletePlan]"])
                    };
                }
            }["TenantProvider.useCallback[deletePlan]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: `Deleted plan "${target.name}"`,
                description: 'Plan permanently removed from the platform catalog.',
                variant: 'info'
            });
            return {
                ok: true
            };
        }
    }["TenantProvider.useCallback[deletePlan]"], [
        requireSuperAdminOrPermission,
        canRoleOrPermission,
        state.plans,
        state.schools
    ]);
    const togglePlanPopular = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[togglePlanPopular]": (planId)=>{
            if (!requireSuperAdminOrPermission('subscription_plans', 'change featured subscription plans')) return;
            let targetName = '';
            let nextPopular = false;
            setState({
                "TenantProvider.useCallback[togglePlanPopular]": (prev)=>{
                    if (!canRoleOrPermission(prev, 'subscription_plans')) return prev;
                    const target = prev.plans.find({
                        "TenantProvider.useCallback[togglePlanPopular].target": (p)=>p.id === planId
                    }["TenantProvider.useCallback[togglePlanPopular].target"]);
                    if (!target) return prev;
                    targetName = target.name;
                    nextPopular = !target.recommended;
                    return {
                        ...prev,
                        plans: prev.plans.map({
                            "TenantProvider.useCallback[togglePlanPopular]": (p)=>{
                                if (p.id === planId) return {
                                    ...p,
                                    recommended: nextPopular
                                };
                                return nextPopular ? {
                                    ...p,
                                    recommended: false
                                } : p;
                            }
                        }["TenantProvider.useCallback[togglePlanPopular]"])
                    };
                }
            }["TenantProvider.useCallback[togglePlanPopular]"]);
            if (targetName) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: nextPopular ? `"${targetName}" marked as Most Popular` : `Removed Popular badge from "${targetName}"`,
                    description: 'Plan spotlight badge updated immediately across billing screens.',
                    variant: 'info'
                });
            }
        }
    }["TenantProvider.useCallback[togglePlanPopular]"], [
        requireSuperAdminOrPermission,
        canRoleOrPermission
    ]);
    const togglePlanArchived = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[togglePlanArchived]": (planId)=>{
            if (!requireSuperAdminOrPermission('subscription_plans', 'archive or restore subscription plans')) return;
            let targetName = '';
            let nextActive = true;
            setState({
                "TenantProvider.useCallback[togglePlanArchived]": (prev)=>{
                    if (!canRoleOrPermission(prev, 'subscription_plans')) return prev;
                    const target = prev.plans.find({
                        "TenantProvider.useCallback[togglePlanArchived].target": (p)=>p.id === planId
                    }["TenantProvider.useCallback[togglePlanArchived].target"]);
                    if (!target) return prev;
                    targetName = target.name;
                    nextActive = !target.isActive;
                    return {
                        ...prev,
                        plans: prev.plans.map({
                            "TenantProvider.useCallback[togglePlanArchived]": (p)=>p.id === planId ? {
                                    ...p,
                                    isActive: nextActive,
                                    recommended: nextActive ? p.recommended : false
                                } : p
                        }["TenantProvider.useCallback[togglePlanArchived]"])
                    };
                }
            }["TenantProvider.useCallback[togglePlanArchived]"]);
            if (targetName) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: nextActive ? `Restored "${targetName}"` : `Archived "${targetName}"`,
                    description: nextActive ? 'Plan is now active and selectable by schools.' : 'Plan archived from new signups while preserving existing tenant references.',
                    variant: nextActive ? 'success' : 'warning'
                });
            }
        }
    }["TenantProvider.useCallback[togglePlanArchived]"], [
        requireSuperAdminOrPermission,
        canRoleOrPermission
    ]);
    const updateTenantControls = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[updateTenantControls]": (schoolId, input)=>{
            if (!requireSuperAdmin('update tenant subscription controls')) return;
            let targetName = '';
            let planLabel = '';
            setState({
                "TenantProvider.useCallback[updateTenantControls]": (prev)=>{
                    if (prev.activeRole !== 'SUPER_ADMIN') return prev;
                    const target = prev.schools.find({
                        "TenantProvider.useCallback[updateTenantControls].target": (s)=>s.id === schoolId
                    }["TenantProvider.useCallback[updateTenantControls].target"]);
                    const plan = prev.plans.find({
                        "TenantProvider.useCallback[updateTenantControls].plan": (p)=>p.id === input.planId
                    }["TenantProvider.useCallback[updateTenantControls].plan"]);
                    if (!target) return prev;
                    targetName = target.name;
                    planLabel = plan?.name ?? target.planName;
                    return {
                        ...prev,
                        schools: prev.schools.map({
                            "TenantProvider.useCallback[updateTenantControls]": (s)=>s.id === schoolId ? {
                                    ...s,
                                    planId: plan ? plan.id : s.planId,
                                    planName: input.subscriptionStatus === 'trial' && !plan ? '7-Day Free Trial' : planLabel,
                                    subscriptionStatus: input.subscriptionStatus,
                                    isActive: input.isActive,
                                    customMonthlyFee: input.customMonthlyFee,
                                    auditNote: input.auditNote?.trim() || undefined
                                } : s
                        }["TenantProvider.useCallback[updateTenantControls]"])
                    };
                }
            }["TenantProvider.useCallback[updateTenantControls]"]);
            if (targetName) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: `Saved subscription controls for ${targetName}`,
                    description: `Plan: ${planLabel} · Status: ${input.subscriptionStatus.toUpperCase()}${input.customMonthlyFee !== null ? ` · Custom Fee: ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatPKR"])(input.customMonthlyFee)}/mo` : ''}`,
                    variant: 'success'
                });
            }
        }
    }["TenantProvider.useCallback[updateTenantControls]"], [
        requireSuperAdmin
    ]);
    const setTenantModuleOverride = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[setTenantModuleOverride]": (schoolId, moduleId, override)=>{
            if (!requireSuperAdmin('modify tenant module overrides')) return;
            setState({
                "TenantProvider.useCallback[setTenantModuleOverride]": (prev)=>{
                    if (prev.activeRole !== 'SUPER_ADMIN') return prev;
                    return {
                        ...prev,
                        schools: prev.schools.map({
                            "TenantProvider.useCallback[setTenantModuleOverride]": (s)=>{
                                if (s.id !== schoolId) return s;
                                const nextOverrides = {
                                    ...s.moduleOverrides ?? {}
                                };
                                if (override === 'default') {
                                    delete nextOverrides[moduleId];
                                } else {
                                    nextOverrides[moduleId] = override;
                                }
                                return {
                                    ...s,
                                    moduleOverrides: nextOverrides
                                };
                            }
                        }["TenantProvider.useCallback[setTenantModuleOverride]"])
                    };
                }
            }["TenantProvider.useCallback[setTenantModuleOverride]"]);
        }
    }["TenantProvider.useCallback[setTenantModuleOverride]"], [
        requireSuperAdmin
    ]);
    const recordTenantPayment = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[recordTenantPayment]": (input)=>{
            if (!requireSuperAdmin('manually record a paid tenant settlement')) return null;
            const amount = Math.max(0, Math.round(Number(input.amount) || 0));
            if (amount <= 0) return null;
            let targetName = '';
            const paidDate = input.paidDate || (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getTodayIsoDate"])();
            const payment = {
                id: `pay-${Date.now()}`,
                schoolId: input.schoolId,
                paidDate,
                paymentDate: paidDate,
                periodLabel: input.periodLabel.trim() || 'Monthly Renewal',
                amount,
                method: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$subscription$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeTenantPaymentMethod"])(input.method),
                referenceNo: input.referenceNo.trim() || `TXN-${Date.now().toString().slice(-5)}`,
                referenceCode: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$subscription$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["generateSubscriptionRef"])(state.tenantPayments, paidDate),
                notes: input.notes.trim() || 'Fee settlement verified by Super Admin.',
                status: 'Paid',
                reviewedAt: new Date().toISOString(),
                reviewedBy: state.currentUser?.name ?? __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROLE_META"].SUPER_ADMIN.personaName
            };
            setState({
                "TenantProvider.useCallback[recordTenantPayment]": (prev)=>{
                    if (prev.activeRole !== 'SUPER_ADMIN') return prev;
                    const target = prev.schools.find({
                        "TenantProvider.useCallback[recordTenantPayment].target": (s)=>s.id === input.schoolId
                    }["TenantProvider.useCallback[recordTenantPayment].target"]);
                    if (!target) return prev;
                    targetName = target.name;
                    const matchedPlan = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["resolveSchoolPlan"])(target, prev.plans) ?? prev.plans[0];
                    return {
                        ...prev,
                        tenantPayments: [
                            payment,
                            ...prev.tenantPayments
                        ],
                        schools: prev.schools.map({
                            "TenantProvider.useCallback[recordTenantPayment]": (s)=>s.id === input.schoolId ? {
                                    ...s,
                                    subscriptionStatus: 'active',
                                    isActive: true,
                                    planId: s.planId ?? matchedPlan?.id,
                                    planName: s.planName.includes('Trial') && matchedPlan ? matchedPlan.name : s.planName
                                } : s
                        }["TenantProvider.useCallback[recordTenantPayment]"])
                    };
                }
            }["TenantProvider.useCallback[recordTenantPayment]"]);
            if (targetName) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: `Recorded ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatPKR"])(payment.amount)} settlement`,
                    description: `${targetName} activated & marked Paid (${payment.method} · ${payment.referenceNo}).`,
                    variant: 'success'
                });
            }
            return payment;
        }
    }["TenantProvider.useCallback[recordTenantPayment]"], [
        requireSuperAdmin,
        state.currentUser?.name,
        state.tenantPayments
    ]);
    const updatePlatformPaymentAccounts = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[updatePlatformPaymentAccounts]": (nextAccounts)=>{
            if (!requireSuperAdminOrPermission('payment_accounts', 'edit platform receiving payment accounts')) {
                return {
                    ok: false,
                    error: 'You do not have permission to update receiving payment accounts.'
                };
            }
            const validation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$subscription$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["validatePlatformPaymentAccounts"])(nextAccounts);
            if (!validation.ok) {
                const firstError = validation.errors.general || validation.errors.bank || validation.errors.jazzCash || validation.errors.easyPaisa || 'Please complete all required fields for enabled payment methods.';
                setToast({
                    id: `toast-${Date.now()}`,
                    title: 'Payment account validation failed',
                    description: firstError,
                    variant: 'warning'
                });
                return {
                    ok: false,
                    error: firstError
                };
            }
            setState({
                "TenantProvider.useCallback[updatePlatformPaymentAccounts]": (prev)=>{
                    if (!canRoleOrPermission(prev, 'payment_accounts')) return prev;
                    return {
                        ...prev,
                        platformPaymentAccounts: validation.normalized
                    };
                }
            }["TenantProvider.useCallback[updatePlatformPaymentAccounts]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: 'Receiving payment accounts updated',
                description: 'Bank Transfer / IBAN, JazzCash, and EasyPaisa settings are saved and persisted.',
                variant: 'success'
            });
            return {
                ok: true
            };
        }
    }["TenantProvider.useCallback[updatePlatformPaymentAccounts]"], [
        requireSuperAdminOrPermission,
        canRoleOrPermission
    ]);
    const submitSubscriptionPayment = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[submitSubscriptionPayment]": (input)=>{
            if (state.activeRole !== 'SCHOOL_ADMIN' && state.activeRole !== 'SUPER_ADMIN') {
                const error = 'Only School Principals or Super Admin can submit subscription payments.';
                setToast({
                    id: `toast-${Date.now()}`,
                    title: 'Access restricted',
                    description: error,
                    variant: 'warning'
                });
                return {
                    ok: false,
                    error
                };
            }
            const targetSchool = state.schools.find({
                "TenantProvider.useCallback[submitSubscriptionPayment].targetSchool": (s)=>s.id === input.schoolId
            }["TenantProvider.useCallback[submitSubscriptionPayment].targetSchool"]);
            if (!targetSchool) {
                return {
                    ok: false,
                    error: 'Target campus not found.'
                };
            }
            if (state.activeRole === 'SCHOOL_ADMIN') {
                const userSchoolId = state.currentUser?.schoolId;
                if (userSchoolId) {
                    const userSchool = state.schools.find({
                        "TenantProvider.useCallback[submitSubscriptionPayment].userSchool": (s)=>s.id === userSchoolId
                    }["TenantProvider.useCallback[submitSubscriptionPayment].userSchool"]);
                    const allowedCampus = targetSchool.id === userSchoolId || userSchool && userSchool.parentSchoolId === null && targetSchool.parentSchoolId === userSchool.id;
                    if (!allowedCampus) {
                        const error = 'You can only submit subscription payments for your own campus.';
                        setToast({
                            id: `toast-${Date.now()}`,
                            title: 'Campus access restricted',
                            description: error,
                            variant: 'warning'
                        });
                        return {
                            ok: false,
                            error
                        };
                    }
                }
            }
            const hasPending = state.tenantPayments.some({
                "TenantProvider.useCallback[submitSubscriptionPayment].hasPending": (p)=>p.schoolId === targetSchool.id && p.status === 'Pending'
            }["TenantProvider.useCallback[submitSubscriptionPayment].hasPending"]);
            if (hasPending) {
                const error = 'A subscription payment request is already pending review for this campus. Please wait for Super Admin approval or rejection before submitting another.';
                setToast({
                    id: `toast-${Date.now()}`,
                    title: 'Pending request already exists',
                    description: error,
                    variant: 'warning'
                });
                return {
                    ok: false,
                    error
                };
            }
            const selectedPlan = state.plans.find({
                "TenantProvider.useCallback[submitSubscriptionPayment].selectedPlan": (p)=>p.id === input.planId
            }["TenantProvider.useCallback[submitSubscriptionPayment].selectedPlan"]);
            if (!selectedPlan) {
                return {
                    ok: false,
                    error: 'Selected subscription plan was not found.'
                };
            }
            const amount = Math.max(0, Math.round(Number(input.amount) || 0));
            if (amount <= 0) {
                return {
                    ok: false,
                    error: 'Payment amount must be greater than PKR 0.'
                };
            }
            const transactionRef = input.transactionRef.trim();
            if (!transactionRef) {
                return {
                    ok: false,
                    error: 'Enter the bank / wallet Transaction ID (TID) or reference.'
                };
            }
            const trimmedProofDataUrl = input.proofDataUrl?.trim() ?? '';
            if (!trimmedProofDataUrl) {
                const error = 'Payment receipt upload is required to submit a subscription payment.';
                setToast({
                    id: `toast-${Date.now()}`,
                    title: 'Payment receipt required',
                    description: error,
                    variant: 'warning'
                });
                return {
                    ok: false,
                    error
                };
            }
            const proofCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$subscription$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["validatePaymentProofDataUrl"])(trimmedProofDataUrl);
            if (!proofCheck.ok) {
                const error = proofCheck.error ?? 'Upload a valid receipt image or PDF under 1.5 MB.';
                setToast({
                    id: `toast-${Date.now()}`,
                    title: 'Invalid payment proof',
                    description: error,
                    variant: 'warning'
                });
                return {
                    ok: false,
                    error
                };
            }
            const paymentDate = input.paymentDate.trim() || (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getTodayIsoDate"])();
            const referenceCode = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$subscription$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["generateSubscriptionRef"])(state.tenantPayments, paymentDate);
            const billingCycleLabel = input.billingCycle === 'yearly' ? 'Yearly (12 Months)' : 'Monthly';
            const payment = {
                id: `pay-${Date.now()}`,
                schoolId: targetSchool.id,
                paidDate: paymentDate,
                paymentDate,
                periodLabel: input.periodLabel?.trim() || `${selectedPlan.name} · ${billingCycleLabel}`,
                amount,
                method: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$subscription$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeTenantPaymentMethod"])(input.method),
                referenceNo: transactionRef,
                referenceCode,
                transactionRef,
                billingCycle: input.billingCycle,
                planId: selectedPlan.id,
                planName: selectedPlan.name,
                proofFileName: input.proofFileName?.trim() || 'payment-receipt',
                proofDataUrl: trimmedProofDataUrl,
                proofNote: input.proofNote?.trim() || undefined,
                notes: input.proofNote?.trim() || `Submitted by ${state.currentUser?.name ?? __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROLE_META"][state.activeRole].personaName} for Super Admin verification.`,
                status: 'Pending',
                submittedAt: new Date().toISOString()
            };
            setState({
                "TenantProvider.useCallback[submitSubscriptionPayment]": (prev)=>{
                    if (prev.activeRole !== 'SCHOOL_ADMIN' && prev.activeRole !== 'SUPER_ADMIN') {
                        return prev;
                    }
                    if (!payment.proofDataUrl || !payment.proofDataUrl.trim()) {
                        return prev;
                    }
                    if (prev.tenantPayments.some({
                        "TenantProvider.useCallback[submitSubscriptionPayment]": (p)=>p.schoolId === targetSchool.id && p.status === 'Pending'
                    }["TenantProvider.useCallback[submitSubscriptionPayment]"])) {
                        return prev;
                    }
                    return {
                        ...prev,
                        tenantPayments: [
                            payment,
                            ...prev.tenantPayments
                        ]
                    };
                }
            }["TenantProvider.useCallback[submitSubscriptionPayment]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: `Payment submitted (${referenceCode})`,
                description: `${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatPKR"])(amount)} via ${payment.method} for ${selectedPlan.name} is now pending Super Admin approval.`,
                variant: 'success'
            });
            return {
                ok: true,
                payment
            };
        }
    }["TenantProvider.useCallback[submitSubscriptionPayment]"], [
        state.activeRole,
        state.currentUser,
        state.plans,
        state.schools,
        state.tenantPayments
    ]);
    const approveSubscriptionPayment = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[approveSubscriptionPayment]": (paymentId, reviewNote)=>{
            if (!requireSuperAdminOrPermission('payment_approvals', 'approve subscription payment requests')) {
                return {
                    ok: false,
                    error: 'You do not have permission to approve subscription payments.'
                };
            }
            const existing = state.tenantPayments.find({
                "TenantProvider.useCallback[approveSubscriptionPayment].existing": (p)=>p.id === paymentId
            }["TenantProvider.useCallback[approveSubscriptionPayment].existing"]);
            if (!existing) {
                return {
                    ok: false,
                    error: 'Payment request not found.'
                };
            }
            if (existing.status !== 'Pending') {
                const error = `Only Pending requests can be approved (current status: ${existing.status}).`;
                return {
                    ok: false,
                    error
                };
            }
            const targetSchool = state.schools.find({
                "TenantProvider.useCallback[approveSubscriptionPayment].targetSchool": (s)=>s.id === existing.schoolId
            }["TenantProvider.useCallback[approveSubscriptionPayment].targetSchool"]);
            if (!targetSchool) {
                return {
                    ok: false,
                    error: 'Associated campus record not found.'
                };
            }
            const matchedPlan = (existing.planId ? state.plans.find({
                "TenantProvider.useCallback[approveSubscriptionPayment]": (p)=>p.id === existing.planId
            }["TenantProvider.useCallback[approveSubscriptionPayment]"]) : undefined) ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["resolveSchoolPlan"])(targetSchool, state.plans) ?? state.plans[0];
            const nextBillingCycle = existing.billingCycle ?? targetSchool.billingCycle ?? 'monthly';
            const reviewedAt = new Date().toISOString();
            const reviewedBy = state.currentUser?.name ?? __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROLE_META"].SUPER_ADMIN.personaName;
            const trimmedNote = reviewNote?.trim();
            const updatedPayment = {
                ...existing,
                status: 'Paid',
                planId: matchedPlan?.id ?? existing.planId,
                planName: matchedPlan?.name ?? existing.planName,
                billingCycle: nextBillingCycle,
                notes: trimmedNote || existing.notes || 'Approved and verified by Super Admin.',
                rejectionReason: undefined,
                reviewedAt,
                reviewedBy
            };
            const rootMainId = targetSchool.parentSchoolId === null ? targetSchool.id : targetSchool.parentSchoolId;
            setState({
                "TenantProvider.useCallback[approveSubscriptionPayment]": (prev)=>{
                    if (!canRoleOrPermission(prev, 'payment_approvals')) return prev;
                    return {
                        ...prev,
                        tenantPayments: prev.tenantPayments.map({
                            "TenantProvider.useCallback[approveSubscriptionPayment]": (p)=>p.id === paymentId ? updatedPayment : p
                        }["TenantProvider.useCallback[approveSubscriptionPayment]"]),
                        schools: prev.schools.map({
                            "TenantProvider.useCallback[approveSubscriptionPayment]": (s)=>{
                                if (s.id === targetSchool.id || s.id === rootMainId || s.parentSchoolId === rootMainId) {
                                    return {
                                        ...s,
                                        subscriptionStatus: 'active',
                                        isActive: true,
                                        planId: matchedPlan?.id ?? s.planId,
                                        planName: matchedPlan?.name ?? s.planName,
                                        billingCycle: nextBillingCycle,
                                        subscriptionExpiresAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$subscription$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["computeExtendedSubscriptionExpiryIso"])(s.subscriptionExpiresAt, nextBillingCycle)
                                    };
                                }
                                return s;
                            }
                        }["TenantProvider.useCallback[approveSubscriptionPayment]"])
                    };
                }
            }["TenantProvider.useCallback[approveSubscriptionPayment]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: `Approved ${updatedPayment.referenceCode || updatedPayment.referenceNo}`,
                description: `${targetSchool.name} activated on ${matchedPlan?.name ?? targetSchool.planName} (${nextBillingCycle === 'yearly' ? '+1 year' : '+1 month'}).`,
                variant: 'success'
            });
            return {
                ok: true,
                payment: updatedPayment
            };
        }
    }["TenantProvider.useCallback[approveSubscriptionPayment]"], [
        requireSuperAdminOrPermission,
        canRoleOrPermission,
        state.currentUser?.name,
        state.plans,
        state.schools,
        state.tenantPayments
    ]);
    const rejectSubscriptionPayment = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[rejectSubscriptionPayment]": (paymentId, rejectionReason)=>{
            if (!requireSuperAdminOrPermission('payment_approvals', 'reject subscription payment requests')) {
                return {
                    ok: false,
                    error: 'You do not have permission to reject subscription payments.'
                };
            }
            const trimmedReason = rejectionReason.trim();
            if (!trimmedReason) {
                const error = 'A rejection reason is required.';
                setToast({
                    id: `toast-${Date.now()}`,
                    title: 'Rejection reason required',
                    description: error,
                    variant: 'warning'
                });
                return {
                    ok: false,
                    error
                };
            }
            const existing = state.tenantPayments.find({
                "TenantProvider.useCallback[rejectSubscriptionPayment].existing": (p)=>p.id === paymentId
            }["TenantProvider.useCallback[rejectSubscriptionPayment].existing"]);
            if (!existing) {
                return {
                    ok: false,
                    error: 'Payment request not found.'
                };
            }
            if (existing.status !== 'Pending') {
                return {
                    ok: false,
                    error: `Only Pending requests can be rejected (current status: ${existing.status}).`
                };
            }
            const targetSchool = state.schools.find({
                "TenantProvider.useCallback[rejectSubscriptionPayment].targetSchool": (s)=>s.id === existing.schoolId
            }["TenantProvider.useCallback[rejectSubscriptionPayment].targetSchool"]);
            const reviewedAt = new Date().toISOString();
            const reviewedBy = state.currentUser?.name ?? __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROLE_META"].SUPER_ADMIN.personaName;
            const updatedPayment = {
                ...existing,
                status: 'Rejected',
                rejectionReason: trimmedReason,
                reviewedAt,
                reviewedBy
            };
            setState({
                "TenantProvider.useCallback[rejectSubscriptionPayment]": (prev)=>{
                    if (!canRoleOrPermission(prev, 'payment_approvals')) return prev;
                    return {
                        ...prev,
                        tenantPayments: prev.tenantPayments.map({
                            "TenantProvider.useCallback[rejectSubscriptionPayment]": (p)=>p.id === paymentId ? updatedPayment : p
                        }["TenantProvider.useCallback[rejectSubscriptionPayment]"])
                    };
                }
            }["TenantProvider.useCallback[rejectSubscriptionPayment]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: `Rejected ${updatedPayment.referenceCode || updatedPayment.referenceNo}`,
                description: `${targetSchool?.name ?? 'Campus'} submission was rejected without activating the subscription.`,
                variant: 'info'
            });
            return {
                ok: true,
                payment: updatedPayment
            };
        }
    }["TenantProvider.useCallback[rejectSubscriptionPayment]"], [
        requireSuperAdminOrPermission,
        canRoleOrPermission,
        state.currentUser?.name,
        state.schools,
        state.tenantPayments
    ]);
    /* ---------------- STRICTLY SUPER_ADMIN-ONLY ASSOCIATE ADMINS CRUD ---------------- */ const createAssociateAdmin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[createAssociateAdmin]": (input)=>{
            if (!requireSuperAdmin('create Associate Admin accounts')) {
                return {
                    ok: false,
                    error: 'Only Platform Super Admin can create Associate Admins.'
                };
            }
            const name = input.name.trim();
            const email = input.email.trim().toLowerCase();
            const password = input.password;
            const permissions = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeAssociatePermissions"])(input.permissions);
            const isActive = input.isActive !== false;
            if (!name) return {
                ok: false,
                error: 'Full name is required.'
            };
            if (!email || !email.includes('@')) return {
                ok: false,
                error: 'A valid email address is required.'
            };
            if (!password || password.length < 6) {
                return {
                    ok: false,
                    error: 'Password must be at least 6 characters long.'
                };
            }
            if (permissions.length === 0) {
                return {
                    ok: false,
                    error: 'Select at least one module permission before saving.'
                };
            }
            const emailConflict = stateRef.current.authAccounts.some({
                "TenantProvider.useCallback[createAssociateAdmin].emailConflict": (acc)=>acc.email.toLowerCase() === email
            }["TenantProvider.useCallback[createAssociateAdmin].emailConflict"]);
            if (emailConflict) {
                return {
                    ok: false,
                    error: `An account with email "${email}" already exists.`
                };
            }
            const now = new Date().toISOString();
            const newRecord = {
                id: `usr-assoc-${Date.now()}`,
                name,
                email,
                password,
                permissions,
                isActive,
                createdAt: now,
                updatedAt: now,
                createdByUserId: stateRef.current.currentUser?.id ?? 'usr-super-admin'
            };
            const newAuthAccount = {
                id: newRecord.id,
                name: newRecord.name,
                email: newRecord.email,
                password: newRecord.password,
                role: 'ASSOCIATE_ADMIN',
                schoolId: null,
                associatePermissions: newRecord.permissions,
                isActive: newRecord.isActive,
                demoLabel: `Associate Admin · ${newRecord.name}`,
                demoDescription: `${newRecord.permissions.length} assigned module(s)`
            };
            setState({
                "TenantProvider.useCallback[createAssociateAdmin]": (prev)=>{
                    if (prev.activeRole !== 'SUPER_ADMIN' || prev.currentUser?.role !== 'SUPER_ADMIN') {
                        return prev;
                    }
                    return {
                        ...prev,
                        associateAdmins: [
                            newRecord,
                            ...prev.associateAdmins
                        ],
                        authAccounts: [
                            ...prev.authAccounts,
                            newAuthAccount
                        ]
                    };
                }
            }["TenantProvider.useCallback[createAssociateAdmin]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: `Created Associate Admin "${newRecord.name}"`,
                description: `Assigned ${permissions.length} module permission(s).`,
                variant: 'success'
            });
            return {
                ok: true,
                record: newRecord
            };
        }
    }["TenantProvider.useCallback[createAssociateAdmin]"], [
        requireSuperAdmin
    ]);
    const updateAssociateAdmin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[updateAssociateAdmin]": (id, input)=>{
            if (!requireSuperAdmin('edit Associate Admin accounts')) {
                return {
                    ok: false,
                    error: 'Only Platform Super Admin can edit Associate Admins.'
                };
            }
            const existing = stateRef.current.associateAdmins.find({
                "TenantProvider.useCallback[updateAssociateAdmin].existing": (a)=>a.id === id
            }["TenantProvider.useCallback[updateAssociateAdmin].existing"]);
            if (!existing) {
                return {
                    ok: false,
                    error: 'Associate Admin account not found.'
                };
            }
            const name = input.name.trim();
            const email = input.email.trim().toLowerCase();
            const permissions = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeAssociatePermissions"])(input.permissions);
            const nextPassword = input.password && input.password.length > 0 ? input.password : existing.password;
            const isActive = input.isActive !== undefined ? input.isActive : existing.isActive;
            if (!name) return {
                ok: false,
                error: 'Full name is required.'
            };
            if (!email || !email.includes('@')) return {
                ok: false,
                error: 'A valid email address is required.'
            };
            if (nextPassword.length < 6) {
                return {
                    ok: false,
                    error: 'Password must be at least 6 characters long.'
                };
            }
            if (permissions.length === 0) {
                return {
                    ok: false,
                    error: 'Select at least one module permission before saving.'
                };
            }
            const emailConflict = stateRef.current.authAccounts.some({
                "TenantProvider.useCallback[updateAssociateAdmin].emailConflict": (acc)=>acc.email.toLowerCase() === email && acc.id !== existing.id && acc.email.toLowerCase() !== existing.email.toLowerCase()
            }["TenantProvider.useCallback[updateAssociateAdmin].emailConflict"]);
            if (emailConflict) {
                return {
                    ok: false,
                    error: `Another account already uses "${email}".`
                };
            }
            const updated = {
                ...existing,
                name,
                email,
                password: nextPassword,
                permissions,
                isActive,
                updatedAt: new Date().toISOString()
            };
            setState({
                "TenantProvider.useCallback[updateAssociateAdmin]": (prev)=>{
                    if (prev.activeRole !== 'SUPER_ADMIN' || prev.currentUser?.role !== 'SUPER_ADMIN') {
                        return prev;
                    }
                    const filteredAccounts = prev.authAccounts.filter({
                        "TenantProvider.useCallback[updateAssociateAdmin].filteredAccounts": (acc)=>acc.id !== existing.id && acc.email.toLowerCase() !== existing.email.toLowerCase()
                    }["TenantProvider.useCallback[updateAssociateAdmin].filteredAccounts"]);
                    const syncedAccount = {
                        id: updated.id,
                        name: updated.name,
                        email: updated.email,
                        password: updated.password,
                        role: 'ASSOCIATE_ADMIN',
                        schoolId: null,
                        associatePermissions: updated.permissions,
                        isActive: updated.isActive,
                        demoLabel: `Associate Admin · ${updated.name}`,
                        demoDescription: `${updated.permissions.length} assigned module(s)`
                    };
                    return {
                        ...prev,
                        associateAdmins: prev.associateAdmins.map({
                            "TenantProvider.useCallback[updateAssociateAdmin]": (a)=>a.id === id ? updated : a
                        }["TenantProvider.useCallback[updateAssociateAdmin]"]),
                        authAccounts: [
                            ...filteredAccounts,
                            syncedAccount
                        ]
                    };
                }
            }["TenantProvider.useCallback[updateAssociateAdmin]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: `Updated "${updated.name}"`,
                description: `${updated.permissions.length} module permission(s) · ${updated.isActive ? 'Active' : 'Deactivated'}.`,
                variant: 'success'
            });
            return {
                ok: true,
                record: updated
            };
        }
    }["TenantProvider.useCallback[updateAssociateAdmin]"], [
        requireSuperAdmin
    ]);
    const toggleAssociateAdminStatus = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[toggleAssociateAdminStatus]": (id)=>{
            if (!requireSuperAdmin('deactivate or reactivate Associate Admin accounts')) {
                return {
                    ok: false,
                    error: 'Only Platform Super Admin can change Associate Admin status.'
                };
            }
            const existing = stateRef.current.associateAdmins.find({
                "TenantProvider.useCallback[toggleAssociateAdminStatus].existing": (a)=>a.id === id
            }["TenantProvider.useCallback[toggleAssociateAdminStatus].existing"]);
            if (!existing) {
                return {
                    ok: false,
                    error: 'Associate Admin account not found.'
                };
            }
            const nextActive = !existing.isActive;
            const updated = {
                ...existing,
                isActive: nextActive,
                updatedAt: new Date().toISOString()
            };
            setState({
                "TenantProvider.useCallback[toggleAssociateAdminStatus]": (prev)=>{
                    if (prev.activeRole !== 'SUPER_ADMIN' || prev.currentUser?.role !== 'SUPER_ADMIN') {
                        return prev;
                    }
                    return {
                        ...prev,
                        associateAdmins: prev.associateAdmins.map({
                            "TenantProvider.useCallback[toggleAssociateAdminStatus]": (a)=>a.id === id ? updated : a
                        }["TenantProvider.useCallback[toggleAssociateAdminStatus]"]),
                        authAccounts: prev.authAccounts.map({
                            "TenantProvider.useCallback[toggleAssociateAdminStatus]": (acc)=>acc.id === existing.id || acc.email.toLowerCase() === existing.email.toLowerCase() ? {
                                    ...acc,
                                    isActive: nextActive
                                } : acc
                        }["TenantProvider.useCallback[toggleAssociateAdminStatus]"])
                    };
                }
            }["TenantProvider.useCallback[toggleAssociateAdminStatus]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: nextActive ? `Reactivated "${updated.name}"` : `Deactivated "${updated.name}"`,
                description: nextActive ? 'This Associate Admin can sign in and access their assigned modules again.' : 'Login and dashboard access are blocked until reactivated.',
                variant: nextActive ? 'success' : 'warning'
            });
            return {
                ok: true,
                record: updated
            };
        }
    }["TenantProvider.useCallback[toggleAssociateAdminStatus]"], [
        requireSuperAdmin
    ]);
    const deleteAssociateAdmin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[deleteAssociateAdmin]": (id)=>{
            if (!requireSuperAdmin('delete Associate Admin accounts')) {
                return {
                    ok: false,
                    error: 'Only Platform Super Admin can delete Associate Admins.'
                };
            }
            const existing = stateRef.current.associateAdmins.find({
                "TenantProvider.useCallback[deleteAssociateAdmin].existing": (a)=>a.id === id
            }["TenantProvider.useCallback[deleteAssociateAdmin].existing"]);
            if (!existing) {
                return {
                    ok: false,
                    error: 'Associate Admin account not found.'
                };
            }
            setState({
                "TenantProvider.useCallback[deleteAssociateAdmin]": (prev)=>{
                    if (prev.activeRole !== 'SUPER_ADMIN' || prev.currentUser?.role !== 'SUPER_ADMIN') {
                        return prev;
                    }
                    return {
                        ...prev,
                        associateAdmins: prev.associateAdmins.filter({
                            "TenantProvider.useCallback[deleteAssociateAdmin]": (a)=>a.id !== id
                        }["TenantProvider.useCallback[deleteAssociateAdmin]"]),
                        authAccounts: prev.authAccounts.filter({
                            "TenantProvider.useCallback[deleteAssociateAdmin]": (acc)=>acc.id !== existing.id && acc.email.toLowerCase() !== existing.email.toLowerCase()
                        }["TenantProvider.useCallback[deleteAssociateAdmin]"])
                    };
                }
            }["TenantProvider.useCallback[deleteAssociateAdmin]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: `Removed "${existing.name}"`,
                description: 'Associate Admin account permanently deleted.',
                variant: 'info'
            });
            return {
                ok: true,
                record: existing
            };
        }
    }["TenantProvider.useCallback[deleteAssociateAdmin]"], [
        requireSuperAdmin
    ]);
    /* ---------------- PHASE 3 MUTATIONS ---------------- */ const addStaffMember = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[addStaffMember]": (input)=>{
            const normalizedEmail = input.email.trim().toLowerCase();
            const normalizedRoleTitle = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeStaffRoleName"])(input.roleTitle) || 'Teacher';
            const assignedPassword = input.password?.trim() || __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"];
            const assignedClasses = normalizedRoleTitle === 'Teacher' ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeAssignedClasses"])(input.assignedClasses) : [];
            const normalizedSections = normalizedRoleTitle === 'Teacher' ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeAssignedSections"])(input.assignedSections) : [];
            const allowSalary = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canViewFinancials"])(state.activeRole);
            const monthlySalary = allowSalary ? Number.isFinite(Number(input.monthlySalary)) && Number(input.monthlySalary) > 0 ? Math.round(Number(input.monthlySalary)) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getDefaultStaffSalary"])(normalizedRoleTitle) : 0;
            const shiftStartTime = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeShiftStartTime"])(input.shiftStartTime);
            const shiftEndTime = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeShiftEndTime"])(input.shiftEndTime);
            const graceMinutes = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeGraceMinutes"])(input.graceMinutes);
            const newStaff = {
                id: `stf-${Date.now()}`,
                schoolId: input.schoolId,
                name: input.name.trim(),
                email: normalizedEmail,
                phone: input.phone.trim(),
                roleTitle: normalizedRoleTitle,
                department: input.department.trim(),
                joiningDate: input.joiningDate || (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getTodayIsoDate"])(),
                status: 'Active',
                monthlySalary,
                shiftStartTime,
                shiftEndTime,
                graceMinutes,
                leaveBalance: {
                    casual: Math.max(0, Number(input.leaveBalance.casual) || 0),
                    sick: Math.max(0, Number(input.leaveBalance.sick) || 0),
                    annual: Math.max(0, Number(input.leaveBalance.annual) || 0)
                },
                assignedClasses,
                assignedSections: normalizedSections.length > 0 ? normalizedSections : undefined
            };
            let provisionedLogin = false;
            setState({
                "TenantProvider.useCallback[addStaffMember]": (prev)=>{
                    const targetCampus = prev.schools.find({
                        "TenantProvider.useCallback[addStaffMember].targetCampus": (s)=>s.id === input.schoolId
                    }["TenantProvider.useCallback[addStaffMember].targetCampus"]);
                    const emailTaken = prev.authAccounts.some({
                        "TenantProvider.useCallback[addStaffMember].emailTaken": (acc)=>acc.email.toLowerCase() === normalizedEmail
                    }["TenantProvider.useCallback[addStaffMember].emailTaken"]);
                    // Hired Admin Staff ALWAYS receives STAFF_ADMIN (never SCHOOL_ADMIN Principal)
                    const portalRole = normalizedRoleTitle === 'Admin Staff' ? 'STAFF_ADMIN' : 'TEACHER';
                    const nextAuthAccounts = emailTaken ? prev.authAccounts : [
                        {
                            id: `usr-stf-${Date.now()}`,
                            name: newStaff.name,
                            email: normalizedEmail,
                            password: assignedPassword,
                            role: portalRole,
                            schoolId: input.schoolId,
                            staffId: newStaff.id,
                            demoLabel: `${newStaff.name} (${newStaff.roleTitle})`,
                            demoDescription: `${targetCampus?.name ?? 'Campus'} · ${newStaff.department}`
                        },
                        ...prev.authAccounts
                    ];
                    const existingCampusRoles = prev.staffRolesBySchool[input.schoolId] ?? [
                        ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_STAFF_ROLES"]
                    ];
                    const nextCampusRoles = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sortStaffRoleLabels"])([
                        ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PROTECTED_SYSTEM_STAFF_ROLES"],
                        ...existingCampusRoles,
                        normalizedRoleTitle
                    ]);
                    provisionedLogin = !emailTaken;
                    return {
                        ...prev,
                        staffMembers: [
                            newStaff,
                            ...prev.staffMembers
                        ],
                        authAccounts: nextAuthAccounts,
                        staffRolesBySchool: {
                            ...prev.staffRolesBySchool,
                            [input.schoolId]: nextCampusRoles
                        },
                        schools: prev.schools.map({
                            "TenantProvider.useCallback[addStaffMember]": (s)=>s.id === input.schoolId ? {
                                    ...s,
                                    stats: {
                                        ...s.stats,
                                        staffCount: s.stats.staffCount + 1
                                    }
                                } : s
                        }["TenantProvider.useCallback[addStaffMember]"])
                    };
                }
            }["TenantProvider.useCallback[addStaffMember]"]);
            const assignedSummary = newStaff.roleTitle === 'Teacher' && assignedClasses.length > 0 ? ` · ${assignedClasses.length} ${assignedClasses.length === 1 ? 'class' : 'classes'} assigned` : '';
            setToast({
                id: `toast-${Date.now()}`,
                title: `${newStaff.name} added to HR directory`,
                description: provisionedLogin ? `${newStaff.roleTitle} · ${newStaff.department}${assignedSummary}. Login: ${normalizedEmail} / ${assignedPassword}.` : `${newStaff.roleTitle} · ${newStaff.department}${assignedSummary} with ${newStaff.leaveBalance.casual}C / ${newStaff.leaveBalance.sick}S / ${newStaff.leaveBalance.annual}A leave quotas.`,
                variant: 'success'
            });
            return newStaff;
        }
    }["TenantProvider.useCallback[addStaffMember]"], [
        state.activeRole
    ]);
    const updateStaffMember = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[updateStaffMember]": (staffId, input)=>{
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isAdminRole"])(state.activeRole)) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: 'Action restricted to Admins',
                    description: 'Only Campus Admins and Super Admins can edit staff profiles.',
                    variant: 'warning'
                });
                return false;
            }
            const target = state.staffMembers.find({
                "TenantProvider.useCallback[updateStaffMember].target": (s)=>s.id === staffId
            }["TenantProvider.useCallback[updateStaffMember].target"]);
            if (!target) return false;
            const trimmedName = input.name.trim();
            const trimmedPhone = input.phone.trim();
            const trimmedDepartment = input.department.trim();
            const normalizedRoleTitle = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeStaffRoleName"])(input.roleTitle) || 'Teacher';
            if (!trimmedName || !trimmedDepartment) return false;
            const allowSalary = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canViewFinancials"])(state.activeRole);
            let resolvedSalary = target.monthlySalary;
            if (allowSalary && input.monthlySalary !== undefined) {
                const numericMonthlySalary = Math.round(Number(input.monthlySalary));
                if (!Number.isFinite(numericMonthlySalary) || numericMonthlySalary <= 0) return false;
                resolvedSalary = numericMonthlySalary;
            }
            const syncedPortalRole = normalizedRoleTitle === 'Admin Staff' ? 'STAFF_ADMIN' : 'TEACHER';
            setState({
                "TenantProvider.useCallback[updateStaffMember]": (prev)=>{
                    const existingCampusRoles = prev.staffRolesBySchool[target.schoolId] ?? [
                        ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_STAFF_ROLES"]
                    ];
                    const nextCampusRoles = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sortStaffRoleLabels"])([
                        ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PROTECTED_SYSTEM_STAFF_ROLES"],
                        ...existingCampusRoles,
                        normalizedRoleTitle
                    ]);
                    return {
                        ...prev,
                        staffMembers: prev.staffMembers.map({
                            "TenantProvider.useCallback[updateStaffMember]": (stf)=>stf.id === staffId ? {
                                    ...stf,
                                    name: trimmedName,
                                    phone: trimmedPhone,
                                    roleTitle: normalizedRoleTitle,
                                    department: trimmedDepartment,
                                    status: input.status,
                                    monthlySalary: allowSalary ? resolvedSalary : stf.monthlySalary,
                                    shiftStartTime: input.shiftStartTime !== undefined ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeShiftStartTime"])(input.shiftStartTime) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeShiftStartTime"])(stf.shiftStartTime),
                                    shiftEndTime: input.shiftEndTime !== undefined ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeShiftEndTime"])(input.shiftEndTime) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeShiftEndTime"])(stf.shiftEndTime),
                                    graceMinutes: input.graceMinutes !== undefined ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeGraceMinutes"])(input.graceMinutes) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeGraceMinutes"])(stf.graceMinutes),
                                    leaveBalance: {
                                        casual: Math.max(0, Number(input.leaveBalance.casual) || 0),
                                        sick: Math.max(0, Number(input.leaveBalance.sick) || 0),
                                        annual: Math.max(0, Number(input.leaveBalance.annual) || 0)
                                    },
                                    assignedClasses: normalizedRoleTitle === 'Teacher' ? stf.assignedClasses : [],
                                    assignedSections: normalizedRoleTitle === 'Teacher' ? stf.assignedSections : undefined
                                } : stf
                        }["TenantProvider.useCallback[updateStaffMember]"]),
                        staffRolesBySchool: {
                            ...prev.staffRolesBySchool,
                            [target.schoolId]: nextCampusRoles
                        },
                        authAccounts: prev.authAccounts.map({
                            "TenantProvider.useCallback[updateStaffMember]": (acc)=>acc.staffId === staffId || acc.email.toLowerCase() === target.email.toLowerCase() && acc.id.startsWith('usr-stf-') ? {
                                    ...acc,
                                    name: trimmedName,
                                    role: syncedPortalRole,
                                    staffId,
                                    demoLabel: `${trimmedName} (${normalizedRoleTitle})`
                                } : acc
                        }["TenantProvider.useCallback[updateStaffMember]"]),
                        currentUser: prev.currentUser && (prev.currentUser.staffId === staffId || prev.currentUser.email.toLowerCase() === target.email.toLowerCase()) ? {
                            ...prev.currentUser,
                            name: trimmedName,
                            staffId
                        } : prev.currentUser
                    };
                }
            }["TenantProvider.useCallback[updateStaffMember]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: `Updated ${trimmedName}`,
                description: `${normalizedRoleTitle} · ${trimmedDepartment} (${input.status}) saved to HR directory.`,
                variant: 'success'
            });
            return true;
        }
    }["TenantProvider.useCallback[updateStaffMember]"], [
        state.activeRole,
        state.staffMembers
    ]);
    const updateStaffClassAssignments = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[updateStaffClassAssignments]": (staffId, assignedClasses, assignedSections)=>{
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isAdminRole"])(state.activeRole)) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: 'Action restricted to Admins',
                    description: 'Only Super Admins and School/Branch Admins can assign classes to teachers.',
                    variant: 'warning'
                });
                return false;
            }
            const target = state.staffMembers.find({
                "TenantProvider.useCallback[updateStaffClassAssignments].target": (s)=>s.id === staffId
            }["TenantProvider.useCallback[updateStaffClassAssignments].target"]);
            if (!target || target.schoolId !== state.activeSchoolId) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: 'Staff member not found in active campus',
                    description: 'Teacher class assignments are strictly scoped to the active campus.',
                    variant: 'warning'
                });
                return false;
            }
            const normalizedClasses = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeAssignedClasses"])(assignedClasses);
            const normalizedSections = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeAssignedSections"])(assignedSections);
            setState({
                "TenantProvider.useCallback[updateStaffClassAssignments]": (prev)=>({
                        ...prev,
                        staffMembers: prev.staffMembers.map({
                            "TenantProvider.useCallback[updateStaffClassAssignments]": (stf)=>stf.id === staffId && stf.schoolId === prev.activeSchoolId ? {
                                    ...stf,
                                    assignedClasses: normalizedClasses,
                                    assignedSections: normalizedSections.length > 0 ? normalizedSections : undefined
                                } : stf
                        }["TenantProvider.useCallback[updateStaffClassAssignments]"])
                    })
            }["TenantProvider.useCallback[updateStaffClassAssignments]"]);
            const classSummary = normalizedClasses.length === 0 ? 'Unassigned (0 classes)' : normalizedClasses.length === 1 ? `1 Class Assigned · ${normalizedClasses[0]}` : `${normalizedClasses.length} Classes Assigned · ${normalizedClasses.join(', ')}`;
            setToast({
                id: `toast-${Date.now()}`,
                title: `Updated classes for ${target.name}`,
                description: normalizedSections.length > 0 ? `${classSummary} (${normalizedSections.join(', ')})` : classSummary,
                variant: 'success'
            });
            return true;
        }
    }["TenantProvider.useCallback[updateStaffClassAssignments]"], [
        state.activeRole,
        state.activeSchoolId,
        state.staffMembers
    ]);
    const addStudent = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[addStudent]": (input)=>{
            const trimmedName = input.name.trim();
            const requestedAdmissionNo = (input.admissionNo ?? '').trim().toUpperCase();
            const trimmedFatherName = (input.fatherName ?? '').trim();
            const trimmedMotherName = (input.motherName ?? '').trim();
            const trimmedGuardianName = (input.guardianName ?? '').trim();
            const trimmedGuardianEmail = (input.guardianEmail ?? input.email ?? '').trim().toLowerCase();
            const trimmedLoginId = input.loginId.trim().toLowerCase();
            const assignedPassword = input.password.trim();
            const trimmedPhone = (input.contactPhone ?? input.phone ?? '').trim();
            const selectedGender = input.gender;
            const className = input.className.trim();
            const section = input.section.trim();
            if (!trimmedName || !className || !section || !trimmedFatherName || !trimmedMotherName || !trimmedLoginId || !assignedPassword) {
                return {
                    ok: false,
                    error: 'Please complete all required student enrollment fields (Full Name, Father Name, Mother Name, Class, Section, Contact Phone, Gender, and Student Portal Login Credentials).'
                };
            }
            if (!trimmedPhone || trimmedPhone.replace(/\D/g, '').length < 7) {
                return {
                    ok: false,
                    error: 'Please enter a valid Contact Phone number (at least 7 digits).'
                };
            }
            if (selectedGender !== 'Male' && selectedGender !== 'Female' && selectedGender !== 'Other') {
                return {
                    ok: false,
                    error: 'Please select the student gender.'
                };
            }
            if (trimmedGuardianEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedGuardianEmail)) {
                return {
                    ok: false,
                    error: 'Please enter a valid Guardian Email address or leave it blank.'
                };
            }
            if (/\s/.test(trimmedLoginId) || trimmedLoginId.length < 3) {
                return {
                    ok: false,
                    error: 'Student Login ID must be at least 3 characters with no spaces.'
                };
            }
            if (assignedPassword.length < 4) {
                return {
                    ok: false,
                    error: 'Student portal password must be at least 4 characters.'
                };
            }
            const allowFee = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canViewFinancials"])(state.activeRole);
            const numericMonthlyFee = allowFee ? Math.round(Number(input.monthlyFee)) : 0;
            if (allowFee && (!Number.isFinite(numericMonthlyFee) || numericMonthlyFee <= 0)) {
                return {
                    ok: false,
                    error: 'Please enter a valid Monthly Tuition Fee greater than PKR 0.'
                };
            }
            const targetSchool = state.schools.find({
                "TenantProvider.useCallback[addStudent].targetSchool": (s)=>s.id === input.schoolId
            }["TenantProvider.useCallback[addStudent].targetSchool"]);
            if (!targetSchool) {
                return {
                    ok: false,
                    error: 'Selected campus could not be found.'
                };
            }
            const campusStudents = state.students.filter({
                "TenantProvider.useCallback[addStudent].campusStudents": (s)=>s.schoolId === input.schoolId
            }["TenantProvider.useCallback[addStudent].campusStudents"]);
            // Guaranteed platform-wide unique Student ID: auto-regenerate if empty or colliding anywhere
            const existingRollSet = new Set();
            for (const s of state.students){
                if (s.admissionNo) existingRollSet.add(s.admissionNo.trim().toLowerCase());
            }
            for (const c of state.linkedChildren){
                if (c.rollNumber) existingRollSet.add(c.rollNumber.trim().toLowerCase());
            }
            const finalAdmissionNo = requestedAdmissionNo && !existingRollSet.has(requestedAdmissionNo.toLowerCase()) ? requestedAdmissionNo : (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["generateUniqueStudentRollNumber"])(state.students, state.linkedChildren, input.schoolId);
            const duplicateLoginId = state.authAccounts.some({
                "TenantProvider.useCallback[addStudent]": (acc)=>acc.email.toLowerCase() === trimmedLoginId
            }["TenantProvider.useCallback[addStudent]"]) || state.students.some({
                "TenantProvider.useCallback[addStudent]": (s)=>s.loginId.trim().toLowerCase() === trimmedLoginId
            }["TenantProvider.useCallback[addStudent]"]);
            if (duplicateLoginId) {
                return {
                    ok: false,
                    error: `Student Login ID "${trimmedLoginId}" is already in use. Please choose a unique Login ID.`
                };
            }
            const cap = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getPlanStudentCap"])(targetSchool, state.plans);
            const currentCount = Math.max(targetSchool.stats.studentsCount, campusStudents.length);
            if (cap.limit !== null && currentCount >= cap.limit) {
                const errorMsg = `${targetSchool.name} has reached its ${cap.planLabel} limit (${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatNumber"])(currentCount)} / ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatNumber"])(cap.limit)} students). Upgrade your subscription plan to enroll more students.`;
                setToast({
                    id: `toast-${Date.now()}`,
                    title: 'Student plan capacity reached',
                    description: errorMsg,
                    variant: 'warning'
                });
                return {
                    ok: false,
                    error: errorMsg,
                    capReached: true,
                    planLimit: cap.limit,
                    currentCount
                };
            }
            const newStudentId = `stu-${Date.now()}`;
            const normalizedClass = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(className);
            const normalizedSection = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeSectionName"])(section) || __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_CLASS_SECTIONS"][0];
            const newStudent = {
                id: newStudentId,
                schoolId: input.schoolId,
                admissionNo: finalAdmissionNo,
                name: trimmedName,
                className: normalizedClass,
                section: normalizedSection,
                fatherName: trimmedFatherName,
                motherName: trimmedMotherName,
                guardianName: trimmedGuardianName || undefined,
                guardianEmail: trimmedGuardianEmail || undefined,
                parentName: trimmedFatherName,
                parentEmail: trimmedGuardianEmail || '',
                loginId: trimmedLoginId,
                password: assignedPassword,
                phone: trimmedPhone,
                contactPhone: trimmedPhone,
                gender: selectedGender,
                photoUrl: input.photoUrl || undefined,
                monthlyFee: numericMonthlyFee,
                assignedDriverId: input.assignedDriverId || null,
                admissionDate: input.admissionDate || (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getTodayIsoDate"])(),
                status: 'Active'
            };
            const newStudentAuthAccount = {
                id: `usr-stu-${Date.now()}`,
                name: trimmedName,
                email: trimmedLoginId,
                password: assignedPassword,
                role: 'STUDENT_PARENT',
                schoolId: input.schoolId,
                studentId: newStudentId,
                demoLabel: `Student · ${trimmedName} (${normalizedClass})`,
                demoDescription: `${targetSchool.name} · ${finalAdmissionNo}`
            };
            const isNewClassSection = !campusStudents.some({
                "TenantProvider.useCallback[addStudent]": (s)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(s.className) === normalizedClass && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeSectionName"])(s.section).toLowerCase() === normalizedSection.toLowerCase()
            }["TenantProvider.useCallback[addStudent]"]);
            setState({
                "TenantProvider.useCallback[addStudent]": (prev)=>{
                    const existingSchoolSections = prev.classSectionsBySchool[input.schoolId] ?? buildSeededCampusSectionsMap();
                    const existingClassSections = existingSchoolSections[normalizedClass] ?? [
                        ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_CLASS_SECTIONS"]
                    ];
                    const nextClassSections = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sortSectionLabels"])([
                        ...existingClassSections,
                        normalizedSection
                    ]);
                    return {
                        ...prev,
                        students: [
                            newStudent,
                            ...prev.students
                        ],
                        authAccounts: [
                            newStudentAuthAccount,
                            ...prev.authAccounts
                        ],
                        classSectionsBySchool: {
                            ...prev.classSectionsBySchool,
                            [input.schoolId]: {
                                ...existingSchoolSections,
                                [normalizedClass]: nextClassSections
                            }
                        },
                        schools: prev.schools.map({
                            "TenantProvider.useCallback[addStudent]": (s)=>s.id === input.schoolId ? {
                                    ...s,
                                    stats: {
                                        ...s.stats,
                                        studentsCount: s.stats.studentsCount + 1,
                                        classesCount: isNewClassSection ? Math.max(1, s.stats.classesCount + 1) : s.stats.classesCount
                                    }
                                } : s
                        }["TenantProvider.useCallback[addStudent]"])
                    };
                }
            }["TenantProvider.useCallback[addStudent]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: `${newStudent.name} enrolled (${newStudent.admissionNo})`,
                description: `Login ID: ${newStudent.loginId} · Password: ${newStudent.password} · Ready for Student ID Card.`,
                variant: 'success'
            });
            return {
                ok: true,
                student: newStudent
            };
        }
    }["TenantProvider.useCallback[addStudent]"], [
        state.activeRole,
        state.schools,
        state.students,
        state.linkedChildren,
        state.authAccounts,
        state.plans
    ]);
    const updateStudentDetails = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[updateStudentDetails]": (studentId, input)=>{
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isAdminRole"])(state.activeRole)) {
                return {
                    ok: false,
                    error: 'Only Principal / School Admins and Super Admins can update student details.'
                };
            }
            const targetStudent = state.students.find({
                "TenantProvider.useCallback[updateStudentDetails].targetStudent": (s)=>s.id === studentId
            }["TenantProvider.useCallback[updateStudentDetails].targetStudent"]);
            if (!targetStudent) {
                return {
                    ok: false,
                    error: 'Student record not found.'
                };
            }
            if (input.fatherName !== undefined && !input.fatherName.trim()) {
                return {
                    ok: false,
                    error: 'Father Name is required.'
                };
            }
            if (input.motherName !== undefined && !input.motherName.trim()) {
                return {
                    ok: false,
                    error: 'Mother Name is required.'
                };
            }
            if (input.guardianEmail !== undefined) {
                const cleanedGuardianEmail = input.guardianEmail.trim().toLowerCase();
                if (cleanedGuardianEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanedGuardianEmail)) {
                    return {
                        ok: false,
                        error: 'Please enter a valid Guardian Email address or leave it blank.'
                    };
                }
            }
            const incomingPhone = input.contactPhone !== undefined ? input.contactPhone : input.phone;
            if (incomingPhone !== undefined) {
                const cleanedPhone = incomingPhone.trim();
                if (!cleanedPhone || cleanedPhone.replace(/\D/g, '').length < 7) {
                    return {
                        ok: false,
                        error: 'Please enter a valid Contact Phone number (at least 7 digits).'
                    };
                }
            }
            if (input.gender !== undefined && input.gender !== 'Male' && input.gender !== 'Female' && input.gender !== 'Other') {
                return {
                    ok: false,
                    error: 'Please select a valid gender.'
                };
            }
            const allowFee = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canViewFinancials"])(state.activeRole);
            if (allowFee && input.monthlyFee !== undefined) {
                const numericFee = Math.round(Number(input.monthlyFee));
                if (!Number.isFinite(numericFee) || numericFee <= 0) {
                    return {
                        ok: false,
                        error: 'Please enter a valid Monthly Tuition Fee greater than PKR 0.'
                    };
                }
            }
            const nextFatherName = input.fatherName !== undefined ? input.fatherName.trim() : targetStudent.fatherName ?? targetStudent.parentName;
            const nextMotherName = input.motherName !== undefined ? input.motherName.trim() : targetStudent.motherName;
            const nextGuardianName = input.guardianName !== undefined ? input.guardianName.trim() || undefined : targetStudent.guardianName;
            const nextGuardianEmail = input.guardianEmail !== undefined ? input.guardianEmail.trim().toLowerCase() || undefined : targetStudent.guardianEmail;
            const nextPhone = incomingPhone !== undefined ? incomingPhone.trim() : targetStudent.contactPhone ?? targetStudent.phone;
            const nextClassName = input.className !== undefined ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(input.className) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(targetStudent.className);
            const nextSection = input.section !== undefined && input.section.trim() ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeSectionName"])(input.section) : targetStudent.section;
            const updatedStudent = {
                ...targetStudent,
                className: nextClassName,
                section: nextSection,
                fatherName: nextFatherName,
                motherName: nextMotherName,
                guardianName: nextGuardianName,
                guardianEmail: nextGuardianEmail,
                parentName: nextFatherName || targetStudent.parentName,
                parentEmail: input.guardianEmail !== undefined ? nextGuardianEmail ?? '' : targetStudent.parentEmail,
                phone: nextPhone,
                contactPhone: nextPhone,
                gender: input.gender !== undefined ? input.gender : targetStudent.gender,
                monthlyFee: allowFee && input.monthlyFee !== undefined ? Math.round(Number(input.monthlyFee)) : targetStudent.monthlyFee,
                assignedDriverId: input.assignedDriverId !== undefined ? input.assignedDriverId || null : targetStudent.assignedDriverId,
                photoUrl: input.photoUrl === null ? undefined : input.photoUrl !== undefined ? input.photoUrl : targetStudent.photoUrl
            };
            setState({
                "TenantProvider.useCallback[updateStudentDetails]": (prev)=>{
                    const existingSchoolSections = prev.classSectionsBySchool[targetStudent.schoolId] ?? buildSeededCampusSectionsMap();
                    const existingClassSections = existingSchoolSections[nextClassName] ?? [
                        ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_CLASS_SECTIONS"]
                    ];
                    const nextClassSections = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sortSectionLabels"])([
                        ...existingClassSections,
                        nextSection
                    ]);
                    return {
                        ...prev,
                        students: prev.students.map({
                            "TenantProvider.useCallback[updateStudentDetails]": (s)=>s.id === studentId ? updatedStudent : s
                        }["TenantProvider.useCallback[updateStudentDetails]"]),
                        classSectionsBySchool: {
                            ...prev.classSectionsBySchool,
                            [targetStudent.schoolId]: {
                                ...existingSchoolSections,
                                [nextClassName]: nextClassSections
                            }
                        }
                    };
                }
            }["TenantProvider.useCallback[updateStudentDetails]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: `Updated ${updatedStudent.name}'s profile`,
                description: input.photoUrl !== undefined ? input.photoUrl === null ? 'Student passport photo removed.' : 'Student passport photo saved and synced to ID Card.' : 'Student family, contact, and profile details updated and saved.',
                variant: 'success'
            });
            return {
                ok: true,
                student: updatedStudent
            };
        }
    }["TenantProvider.useCallback[updateStudentDetails]"], [
        state.activeRole,
        state.students
    ]);
    const resetStudentPassword = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[resetStudentPassword]": (studentId, newPassword)=>{
            const trimmedPassword = newPassword.trim();
            if (trimmedPassword.length < 4) {
                return {
                    ok: false,
                    error: 'Password must be at least 4 characters.'
                };
            }
            const targetStudent = state.students.find({
                "TenantProvider.useCallback[resetStudentPassword].targetStudent": (s)=>s.id === studentId
            }["TenantProvider.useCallback[resetStudentPassword].targetStudent"]);
            if (!targetStudent) {
                return {
                    ok: false,
                    error: 'Student record not found.'
                };
            }
            const campus = state.schools.find({
                "TenantProvider.useCallback[resetStudentPassword].campus": (s)=>s.id === targetStudent.schoolId
            }["TenantProvider.useCallback[resetStudentPassword].campus"]);
            setState({
                "TenantProvider.useCallback[resetStudentPassword]": (prev)=>{
                    const updatedStudents = prev.students.map({
                        "TenantProvider.useCallback[resetStudentPassword].updatedStudents": (s)=>s.id === studentId ? {
                                ...s,
                                password: trimmedPassword
                            } : s
                    }["TenantProvider.useCallback[resetStudentPassword].updatedStudents"]);
                    const hasMatchingAuth = prev.authAccounts.some({
                        "TenantProvider.useCallback[resetStudentPassword].hasMatchingAuth": (acc)=>acc.studentId === studentId || acc.email.toLowerCase() === targetStudent.loginId.toLowerCase()
                    }["TenantProvider.useCallback[resetStudentPassword].hasMatchingAuth"]);
                    const updatedAuthAccounts = hasMatchingAuth ? prev.authAccounts.map({
                        "TenantProvider.useCallback[resetStudentPassword]": (acc)=>acc.studentId === studentId || acc.email.toLowerCase() === targetStudent.loginId.toLowerCase() ? {
                                ...acc,
                                password: trimmedPassword,
                                studentId,
                                schoolId: targetStudent.schoolId
                            } : acc
                    }["TenantProvider.useCallback[resetStudentPassword]"]) : [
                        {
                            id: `usr-stu-${Date.now()}`,
                            name: targetStudent.name,
                            email: targetStudent.loginId,
                            password: trimmedPassword,
                            role: 'STUDENT_PARENT',
                            schoolId: targetStudent.schoolId,
                            studentId,
                            demoLabel: `Student · ${targetStudent.name} (${targetStudent.className})`,
                            demoDescription: `${campus?.name ?? 'Campus'} · ${targetStudent.admissionNo}`
                        },
                        ...prev.authAccounts
                    ];
                    return {
                        ...prev,
                        students: updatedStudents,
                        authAccounts: updatedAuthAccounts
                    };
                }
            }["TenantProvider.useCallback[resetStudentPassword]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: `Password reset for ${targetStudent.name}`,
                description: `Login ID: ${targetStudent.loginId} · New Password: ${trimmedPassword}`,
                variant: 'success'
            });
            return {
                ok: true
            };
        }
    }["TenantProvider.useCallback[resetStudentPassword]"], [
        state.students,
        state.schools
    ]);
    const saveEmployeeAttendance = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[saveEmployeeAttendance]": (schoolId, date, entries)=>{
            const today = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getTodayIsoDate"])();
            setState({
                "TenantProvider.useCallback[saveEmployeeAttendance]": (prev)=>{
                    const entryMap = new Map(entries.map({
                        "TenantProvider.useCallback[saveEmployeeAttendance]": (e)=>[
                                e.staffId,
                                e
                            ]
                    }["TenantProvider.useCallback[saveEmployeeAttendance]"]));
                    const previousByStaffId = new Map(prev.employeeAttendance.filter({
                        "TenantProvider.useCallback[saveEmployeeAttendance]": (rec)=>rec.schoolId === schoolId && rec.date === date && entryMap.has(rec.staffId)
                    }["TenantProvider.useCallback[saveEmployeeAttendance]"]).map({
                        "TenantProvider.useCallback[saveEmployeeAttendance]": (rec)=>[
                                rec.staffId,
                                rec
                            ]
                    }["TenantProvider.useCallback[saveEmployeeAttendance]"]));
                    const retained = prev.employeeAttendance.filter({
                        "TenantProvider.useCallback[saveEmployeeAttendance].retained": (rec)=>!(rec.schoolId === schoolId && rec.date === date && entryMap.has(rec.staffId))
                    }["TenantProvider.useCallback[saveEmployeeAttendance].retained"]);
                    const staffById = new Map(prev.staffMembers.map({
                        "TenantProvider.useCallback[saveEmployeeAttendance]": (s)=>[
                                s.id,
                                s
                            ]
                    }["TenantProvider.useCallback[saveEmployeeAttendance]"]));
                    const upserted = entries.map({
                        "TenantProvider.useCallback[saveEmployeeAttendance].upserted": (entry)=>{
                            const prevRec = previousByStaffId.get(entry.staffId);
                            const staff = staffById.get(entry.staffId);
                            const appliedShiftStartTime = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeShiftStartTime"])(entry.appliedShiftStartTime ?? staff?.shiftStartTime);
                            const appliedShiftEndTime = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeShiftEndTime"])(entry.appliedShiftEndTime ?? staff?.shiftEndTime);
                            const appliedGraceMinutes = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeGraceMinutes"])(entry.appliedGraceMinutes ?? staff?.graceMinutes);
                            const hasValidCheckIn = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["parseTimeToMinutes"])(entry.checkInTime) !== null;
                            const checkInTime = hasValidCheckIn ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeShiftStartTime"])(entry.checkInTime) : undefined;
                            const hasValidCheckOut = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["parseTimeToMinutes"])(entry.checkOutTime) !== null;
                            const checkOutTime = hasValidCheckOut ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeShiftEndTime"])(entry.checkOutTime) : undefined;
                            const evalRes = checkInTime ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["evaluateCheckInLateness"])(checkInTime, appliedShiftStartTime, appliedGraceMinutes) : null;
                            const isNonArrival = entry.status === 'Absent' || entry.status === 'Half Day' || entry.status === 'On Leave';
                            const resolvedStatus = !entry.manualOverride && !isNonArrival && evalRes ? evalRes.isLate ? 'Late' : 'Present' : entry.status;
                            const resolvedIsLate = resolvedStatus === 'Late' || !isNonArrival && !entry.manualOverride && Boolean(evalRes?.isLate);
                            const resolvedLateMinutes = resolvedIsLate ? entry.lateMinutes !== undefined && Number.isFinite(entry.lateMinutes) ? Math.max(0, Math.round(entry.lateMinutes)) : evalRes?.lateMinutes ?? 0 : 0;
                            const keptAutoCheckout = Boolean(checkOutTime && prevRec?.autoCheckedOut && checkOutTime === prevRec.checkOutTime);
                            const resolvedCheckoutSource = !checkOutTime ? undefined : keptAutoCheckout ? 'SYSTEM_AUTO_5PM' : prevRec?.checkOutTime === checkOutTime && prevRec?.checkoutSource ? prevRec.checkoutSource : 'ADMIN';
                            return {
                                id: `ea-${schoolId}-${entry.staffId}-${date}`,
                                schoolId,
                                staffId: entry.staffId,
                                date,
                                status: resolvedStatus,
                                remarks: entry.remarks.trim(),
                                ...checkInTime ? {
                                    checkInTime
                                } : {},
                                ...checkOutTime ? {
                                    checkOutTime
                                } : {},
                                ...keptAutoCheckout ? {
                                    autoCheckedOut: true
                                } : {},
                                ...resolvedCheckoutSource ? {
                                    checkoutSource: resolvedCheckoutSource
                                } : {},
                                isLate: resolvedIsLate,
                                lateMinutes: resolvedLateMinutes,
                                ...entry.manualOverride ? {
                                    manualOverride: true
                                } : {},
                                appliedShiftStartTime,
                                appliedShiftEndTime,
                                appliedGraceMinutes,
                                source: prevRec?.source ?? 'ADMIN',
                                ...prevRec?.locationVerified !== undefined ? {
                                    locationVerified: prevRec.locationVerified
                                } : {},
                                ...prevRec?.distanceMeters !== undefined ? {
                                    distanceMeters: prevRec.distanceMeters
                                } : {},
                                ...prevRec?.accuracyMeters !== undefined ? {
                                    accuracyMeters: prevRec.accuracyMeters
                                } : {},
                                ...prevRec?.capturedLat !== undefined ? {
                                    capturedLat: prevRec.capturedLat
                                } : {},
                                ...prevRec?.capturedLng !== undefined ? {
                                    capturedLng: prevRec.capturedLng
                                } : {}
                            };
                        }
                    }["TenantProvider.useCallback[saveEmployeeAttendance].upserted"]);
                    const updatedStaff = date === today ? prev.staffMembers.map({
                        "TenantProvider.useCallback[saveEmployeeAttendance]": (stf)=>{
                            if (stf.schoolId !== schoolId) return stf;
                            const matched = entryMap.get(stf.id);
                            if (!matched) return stf;
                            return {
                                ...stf,
                                status: matched.status === 'On Leave' ? 'On Leave' : 'Active'
                            };
                        }
                    }["TenantProvider.useCallback[saveEmployeeAttendance]"]) : prev.staffMembers;
                    return {
                        ...prev,
                        staffMembers: updatedStaff,
                        employeeAttendance: [
                            ...upserted,
                            ...retained
                        ]
                    };
                }
            }["TenantProvider.useCallback[saveEmployeeAttendance]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: 'Employee attendance saved',
                description: `Recorded ${entries.length} staff attendance ${entries.length === 1 ? 'entry' : 'entries'} for ${date}.`,
                variant: 'success'
            });
        }
    }["TenantProvider.useCallback[saveEmployeeAttendance]"], []);
    const updateSchoolAttendanceGeofence = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[updateSchoolAttendanceGeofence]": (schoolId, config)=>{
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isAdminRole"])(state.activeRole)) {
                return {
                    ok: false,
                    error: 'Only School or Branch Admins can update campus GPS attendance settings.'
                };
            }
            if (config.enabled && !(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$geofence$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isValidCoordinatePair"])(config.latitude, config.longitude)) {
                return {
                    ok: false,
                    error: 'Enter valid campus latitude and longitude coordinates before enabling GPS attendance.'
                };
            }
            const normalized = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$geofence$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeAttendanceGeofence"])({
                ...config,
                updatedAt: new Date().toISOString()
            });
            if (!normalized) {
                return {
                    ok: false,
                    error: 'Invalid campus geofence settings.'
                };
            }
            setState({
                "TenantProvider.useCallback[updateSchoolAttendanceGeofence]": (prev)=>({
                        ...prev,
                        schools: prev.schools.map({
                            "TenantProvider.useCallback[updateSchoolAttendanceGeofence]": (school)=>school.id === schoolId ? {
                                    ...school,
                                    attendanceGeofence: normalized
                                } : school
                        }["TenantProvider.useCallback[updateSchoolAttendanceGeofence]"])
                    })
            }["TenantProvider.useCallback[updateSchoolAttendanceGeofence]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: normalized.enabled ? 'Campus GPS attendance enabled' : 'Campus GPS settings saved',
                description: normalized.enabled ? `Verified radius set to ${normalized.radiusMeters}m${normalized.label ? ` (${normalized.label})` : ''}.` : 'Mobile GPS self check-in is currently paused for this campus.',
                variant: 'success'
            });
            return {
                ok: true
            };
        }
    }["TenantProvider.useCallback[updateSchoolAttendanceGeofence]"], [
        state.activeRole
    ]);
    const saveStudentAttendance = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[saveStudentAttendance]": (schoolId, date, entries, options)=>{
            // Strict role guard: Students cannot save student attendance (Admins & Teachers allowed)
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isAdminRole"])(state.activeRole) && state.activeRole !== 'TEACHER') {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: 'Attendance marking not permitted',
                    description: 'Only Admins and assigned Teachers can mark student attendance.',
                    variant: 'warning'
                });
                return {
                    ok: false,
                    savedCount: 0,
                    blockedCount: entries.length,
                    error: 'Only Admins and assigned Teachers can mark student attendance.'
                };
            }
            // Strict multi-tenant campus scoping
            if (schoolId !== state.activeSchoolId) {
                return {
                    ok: false,
                    savedCount: 0,
                    blockedCount: entries.length,
                    error: 'Cannot mark attendance for students outside the active campus.'
                };
            }
            // Resolve teacher profile for Teacher role enforcement
            let activeTeacherRecord = null;
            if (state.activeRole === 'TEACHER') {
                const campusStaff = state.staffMembers.filter({
                    "TenantProvider.useCallback[saveStudentAttendance].campusStaff": (s)=>s.schoolId === schoolId
                }["TenantProvider.useCallback[saveStudentAttendance].campusStaff"]);
                activeTeacherRecord = campusStaff.find({
                    "TenantProvider.useCallback[saveStudentAttendance]": (s)=>s.email.toLowerCase() === state.currentUser?.email.toLowerCase()
                }["TenantProvider.useCallback[saveStudentAttendance]"]) ?? campusStaff.find({
                    "TenantProvider.useCallback[saveStudentAttendance]": (s)=>s.name.toLowerCase() === state.currentUser?.name.toLowerCase()
                }["TenantProvider.useCallback[saveStudentAttendance]"]) ?? campusStaff.find({
                    "TenantProvider.useCallback[saveStudentAttendance]": (s)=>s.roleTitle === 'Teacher'
                }["TenantProvider.useCallback[saveStudentAttendance]"]) ?? campusStaff[0] ?? null;
                const assignedClasses = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeAssignedClasses"])(activeTeacherRecord?.assignedClasses);
                if (!activeTeacherRecord || assignedClasses.length === 0) {
                    const errorMsg = 'No classes assigned yet. Please ask School Admin to assign your class(es).';
                    setToast({
                        id: `toast-${Date.now()}`,
                        title: 'Attendance blocked · No assigned classes',
                        description: errorMsg,
                        variant: 'warning'
                    });
                    return {
                        ok: false,
                        savedCount: 0,
                        blockedCount: entries.length,
                        error: errorMsg
                    };
                }
            }
            const campusStudentsMap = new Map(state.students.filter({
                "TenantProvider.useCallback[saveStudentAttendance]": (stu)=>stu.schoolId === schoolId
            }["TenantProvider.useCallback[saveStudentAttendance]"]).map({
                "TenantProvider.useCallback[saveStudentAttendance]": (stu)=>[
                        stu.id,
                        stu
                    ]
            }["TenantProvider.useCallback[saveStudentAttendance]"]));
            const authorizedEntries = [];
            let blockedCount = 0;
            for (const entry of entries){
                const stu = campusStudentsMap.get(entry.studentId);
                if (!stu) {
                    blockedCount += 1;
                    continue;
                }
                if (state.activeRole === 'TEACHER' && !(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isStudentAssignedToTeacher"])(stu, activeTeacherRecord)) {
                    blockedCount += 1;
                    continue;
                }
                authorizedEntries.push({
                    ...entry,
                    className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(stu.className),
                    section: stu.section
                });
            }
            if (authorizedEntries.length === 0) {
                if (blockedCount > 0) {
                    const errorMsg = 'You can only mark attendance for students belonging to your assigned class(es).';
                    setToast({
                        id: `toast-${Date.now()}`,
                        title: 'Unassigned class attendance blocked',
                        description: errorMsg,
                        variant: 'warning'
                    });
                    return {
                        ok: false,
                        savedCount: 0,
                        blockedCount,
                        error: errorMsg
                    };
                }
                return {
                    ok: true,
                    savedCount: 0,
                    blockedCount: 0
                };
            }
            setState({
                "TenantProvider.useCallback[saveStudentAttendance]": (prev)=>{
                    const entryMap = new Map(authorizedEntries.map({
                        "TenantProvider.useCallback[saveStudentAttendance]": (e)=>[
                                e.studentId,
                                e
                            ]
                    }["TenantProvider.useCallback[saveStudentAttendance]"]));
                    const retained = prev.studentAttendance.filter({
                        "TenantProvider.useCallback[saveStudentAttendance].retained": (rec)=>!(rec.schoolId === schoolId && rec.date === date && entryMap.has(rec.studentId))
                    }["TenantProvider.useCallback[saveStudentAttendance].retained"]);
                    const upserted = authorizedEntries.map({
                        "TenantProvider.useCallback[saveStudentAttendance].upserted": (entry)=>({
                                id: `sa-${schoolId}-${entry.studentId}-${date}`,
                                schoolId,
                                studentId: entry.studentId,
                                className: entry.className,
                                section: entry.section,
                                date,
                                status: entry.status,
                                remarks: entry.remarks.trim()
                            })
                    }["TenantProvider.useCallback[saveStudentAttendance].upserted"]);
                    return {
                        ...prev,
                        studentAttendance: [
                            ...upserted,
                            ...retained
                        ]
                    };
                }
            }["TenantProvider.useCallback[saveStudentAttendance]"]);
            if (blockedCount > 0) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: 'Saved assigned class attendance',
                    description: `Saved ${authorizedEntries.length} assigned ${authorizedEntries.length === 1 ? 'student' : 'students'}; blocked ${blockedCount} unassigned ${blockedCount === 1 ? 'entry' : 'entries'}.`,
                    variant: 'warning'
                });
            } else if (!options?.silentToast) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: 'Student attendance saved',
                    description: `Saved roll call for ${authorizedEntries.length} ${authorizedEntries.length === 1 ? 'student' : 'students'} on ${date}.`,
                    variant: 'success'
                });
            }
            return {
                ok: true,
                savedCount: authorizedEntries.length,
                blockedCount
            };
        }
    }["TenantProvider.useCallback[saveStudentAttendance]"], [
        state.activeRole,
        state.activeSchoolId,
        state.currentUser,
        state.staffMembers,
        state.students
    ]);
    const applyLeaveRequest = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[applyLeaveRequest]": (input)=>{
            const created = {
                id: `lr-${Date.now()}`,
                schoolId: input.schoolId,
                applicantType: input.applicantType,
                applicantId: input.applicantId,
                applicantName: input.applicantName,
                applicantMeta: input.applicantMeta,
                leaveType: input.leaveType,
                fromDate: input.fromDate,
                toDate: input.toDate,
                daysCount: input.daysCount,
                reason: input.reason.trim(),
                status: 'Pending',
                payType: null,
                reviewNote: '',
                reviewedAt: null,
                reviewedBy: null
            };
            setState({
                "TenantProvider.useCallback[applyLeaveRequest]": (prev)=>({
                        ...prev,
                        leaveRequests: [
                            created,
                            ...prev.leaveRequests
                        ]
                    })
            }["TenantProvider.useCallback[applyLeaveRequest]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: 'Leave request submitted',
                description: `${created.leaveType} leave for ${created.applicantName} (${created.daysCount} ${created.daysCount === 1 ? 'day' : 'days'}) is now pending approval.`,
                variant: 'success'
            });
            return created;
        }
    }["TenantProvider.useCallback[applyLeaveRequest]"], []);
    const decideLeaveRequest = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[decideLeaveRequest]": (leaveId, decision, reviewNote = '')=>{
            let outcome = null;
            let blockedReason = null;
            setState({
                "TenantProvider.useCallback[decideLeaveRequest]": (prev)=>{
                    if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isAdminRole"])(prev.activeRole)) {
                        blockedReason = 'Only Super Admins and School/Branch Admins can decide leave requests.';
                        return prev;
                    }
                    const targetReq = prev.leaveRequests.find({
                        "TenantProvider.useCallback[decideLeaveRequest].targetReq": (r)=>r.id === leaveId
                    }["TenantProvider.useCallback[decideLeaveRequest].targetReq"]);
                    if (!targetReq) return prev;
                    // Enforce strict campus scoping
                    if (targetReq.schoolId !== prev.activeSchoolId) {
                        blockedReason = 'Cannot review a leave request belonging to another campus.';
                        return prev;
                    }
                    const isStudentLeave = targetReq.applicantType === 'STUDENT';
                    const nextStatus = decision === 'REJECTED' ? 'Rejected' : isStudentLeave ? 'APPROVED' : 'Approved';
                    const nextPayType = isStudentLeave ? null : decision === 'PAID' ? 'PAID' : decision === 'UNPAID' ? 'UNPAID' : decision === 'APPROVED' ? 'PAID' : null;
                    const reviewedAt = new Date().toISOString();
                    const reviewerName = prev.currentUser?.name ?? __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROLE_META"][prev.activeRole].personaName;
                    const cleanedNote = reviewNote.trim();
                    const updatedRequests = prev.leaveRequests.map({
                        "TenantProvider.useCallback[decideLeaveRequest].updatedRequests": (r)=>r.id === leaveId ? {
                                ...r,
                                status: nextStatus,
                                payType: nextPayType,
                                reviewNote: cleanedNote,
                                reviewedAt,
                                reviewedBy: reviewerName
                            } : r
                    }["TenantProvider.useCallback[decideLeaveRequest].updatedRequests"]);
                    const wasPaidApproved = targetReq.applicantType === 'EMPLOYEE' && targetReq.status === 'Approved' && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["resolveLeavePayType"])(targetReq.status, targetReq.payType, targetReq.applicantType) === 'PAID';
                    const willBePaidApproved = targetReq.applicantType === 'EMPLOYEE' && (decision === 'PAID' || decision === 'APPROVED');
                    let updatedStaff = prev.staffMembers;
                    let quotaChanged = 'none';
                    if (targetReq.applicantType === 'EMPLOYEE') {
                        if (!wasPaidApproved && willBePaidApproved) {
                            quotaChanged = 'deducted';
                            updatedStaff = prev.staffMembers.map({
                                "TenantProvider.useCallback[decideLeaveRequest]": (stf)=>{
                                    if (stf.id !== targetReq.applicantId) return stf;
                                    const bal = {
                                        ...stf.leaveBalance
                                    };
                                    if (targetReq.leaveType === 'Sick') {
                                        bal.sick = Math.max(0, bal.sick - targetReq.daysCount);
                                    } else if (targetReq.leaveType === 'Annual') {
                                        bal.annual = Math.max(0, bal.annual - targetReq.daysCount);
                                    } else {
                                        bal.casual = Math.max(0, bal.casual - targetReq.daysCount);
                                    }
                                    return {
                                        ...stf,
                                        leaveBalance: bal
                                    };
                                }
                            }["TenantProvider.useCallback[decideLeaveRequest]"]);
                        } else if (wasPaidApproved && !willBePaidApproved) {
                            quotaChanged = 'restored';
                            updatedStaff = prev.staffMembers.map({
                                "TenantProvider.useCallback[decideLeaveRequest]": (stf)=>{
                                    if (stf.id !== targetReq.applicantId) return stf;
                                    const bal = {
                                        ...stf.leaveBalance
                                    };
                                    if (targetReq.leaveType === 'Sick') {
                                        bal.sick = bal.sick + targetReq.daysCount;
                                    } else if (targetReq.leaveType === 'Annual') {
                                        bal.annual = bal.annual + targetReq.daysCount;
                                    } else {
                                        bal.casual = bal.casual + targetReq.daysCount;
                                    }
                                    return {
                                        ...stf,
                                        leaveBalance: bal
                                    };
                                }
                            }["TenantProvider.useCallback[decideLeaveRequest]"]);
                        }
                    }
                    outcome = {
                        req: targetReq,
                        quotaChanged
                    };
                    return {
                        ...prev,
                        leaveRequests: updatedRequests,
                        staffMembers: updatedStaff
                    };
                }
            }["TenantProvider.useCallback[decideLeaveRequest]"]);
            if (blockedReason) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: 'Action not permitted',
                    description: blockedReason,
                    variant: 'warning'
                });
                return;
            }
            if (outcome) {
                const { req, quotaChanged } = outcome;
                const quotaMsg = quotaChanged === 'deducted' ? ` Deducted ${req.daysCount}d from ${req.leaveType.toLowerCase()} leave balance.` : quotaChanged === 'restored' ? ` Restored ${req.daysCount}d back to ${req.leaveType.toLowerCase()} leave balance.` : '';
                if (decision === 'REJECTED') {
                    setToast({
                        id: `toast-${Date.now()}`,
                        title: 'Leave request rejected',
                        description: `${req.applicantName}'s ${req.leaveType} leave has been rejected.${quotaMsg}`,
                        variant: 'warning'
                    });
                } else if (req.applicantType === 'STUDENT' || decision === 'APPROVED') {
                    setToast({
                        id: `toast-${Date.now()}`,
                        title: 'Student leave approved',
                        description: `${req.applicantName}'s ${req.leaveType} leave (${req.daysCount}d) has been marked Approved.`,
                        variant: 'success'
                    });
                } else if (decision === 'PAID') {
                    setToast({
                        id: `toast-${Date.now()}`,
                        title: 'Leave approved as Paid',
                        description: `${req.applicantName}'s ${req.leaveType} leave (${req.daysCount}d) is marked Paid Approved.${quotaMsg}`,
                        variant: 'success'
                    });
                } else {
                    setToast({
                        id: `toast-${Date.now()}`,
                        title: 'Leave approved as Unpaid',
                        description: `${req.applicantName}'s ${req.leaveType} leave (${req.daysCount}d) is marked Unpaid Approved.${quotaMsg}`,
                        variant: 'info'
                    });
                }
            }
        }
    }["TenantProvider.useCallback[decideLeaveRequest]"], []);
    const approvePaidLeave = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[approvePaidLeave]": (leaveId, reviewNote = '')=>{
            decideLeaveRequest(leaveId, 'PAID', reviewNote);
        }
    }["TenantProvider.useCallback[approvePaidLeave]"], [
        decideLeaveRequest
    ]);
    const approveUnpaidLeave = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[approveUnpaidLeave]": (leaveId, reviewNote = '')=>{
            decideLeaveRequest(leaveId, 'UNPAID', reviewNote);
        }
    }["TenantProvider.useCallback[approveUnpaidLeave]"], [
        decideLeaveRequest
    ]);
    const approveStudentLeave = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[approveStudentLeave]": (leaveId, reviewNote = '')=>{
            decideLeaveRequest(leaveId, 'APPROVED', reviewNote);
        }
    }["TenantProvider.useCallback[approveStudentLeave]"], [
        decideLeaveRequest
    ]);
    const rejectLeaveRequest = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[rejectLeaveRequest]": (leaveId, reviewNote = '')=>{
            decideLeaveRequest(leaveId, 'REJECTED', reviewNote);
        }
    }["TenantProvider.useCallback[rejectLeaveRequest]"], [
        decideLeaveRequest
    ]);
    const reviewLeaveRequest = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[reviewLeaveRequest]": (requestId, decision, reviewNote)=>{
            decideLeaveRequest(requestId, decision === 'Approved' ? 'APPROVED' : 'REJECTED', reviewNote);
        }
    }["TenantProvider.useCallback[reviewLeaveRequest]"], [
        decideLeaveRequest
    ]);
    /* ---------------- PHASE 4 MUTATIONS ---------------- */ const upsertExamMarks = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[upsertExamMarks]": (schoolId, examName, subject, totalMarks, entries, status)=>{
            const updatedAt = new Date().toISOString();
            setState({
                "TenantProvider.useCallback[upsertExamMarks]": (prev)=>{
                    const entryMap = new Map(entries.map({
                        "TenantProvider.useCallback[upsertExamMarks]": (e)=>[
                                e.studentId,
                                e
                            ]
                    }["TenantProvider.useCallback[upsertExamMarks]"]));
                    const retained = prev.examMarks.filter({
                        "TenantProvider.useCallback[upsertExamMarks].retained": (rec)=>!(rec.schoolId === schoolId && rec.examName === examName && rec.subject === subject && entryMap.has(rec.studentId))
                    }["TenantProvider.useCallback[upsertExamMarks].retained"]);
                    const upserted = entries.map({
                        "TenantProvider.useCallback[upsertExamMarks].upserted": (entry)=>({
                                id: `mk-${schoolId}-${examName}-${subject}-${entry.studentId}`,
                                schoolId,
                                studentId: entry.studentId,
                                studentName: entry.studentName,
                                admissionNo: entry.admissionNo,
                                className: entry.className,
                                section: entry.section,
                                examName,
                                subject,
                                obtainedMarks: entry.obtainedMarks,
                                totalMarks,
                                status,
                                updatedAt
                            })
                    }["TenantProvider.useCallback[upsertExamMarks].upserted"]);
                    return {
                        ...prev,
                        examMarks: [
                            ...upserted,
                            ...retained
                        ]
                    };
                }
            }["TenantProvider.useCallback[upsertExamMarks]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: status === 'Published' ? 'Exam marks published' : 'Exam marks saved as draft',
                description: status === 'Published' ? `${subject} (${examName}) results for ${entries.length} students are now live in Student report cards.` : `${subject} (${examName}) draft saved for ${entries.length} students. Publish when ready for students.`,
                variant: status === 'Published' ? 'success' : 'info'
            });
        }
    }["TenantProvider.useCallback[upsertExamMarks]"], []);
    const saveExamMarks = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[saveExamMarks]": (schoolId, examName, subject, totalMarks, entries)=>{
            upsertExamMarks(schoolId, examName, subject, totalMarks, entries, 'Draft');
        }
    }["TenantProvider.useCallback[saveExamMarks]"], [
        upsertExamMarks
    ]);
    const publishExamMarks = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[publishExamMarks]": (schoolId, examName, subject, totalMarks, entries)=>{
            upsertExamMarks(schoolId, examName, subject, totalMarks, entries, 'Published');
        }
    }["TenantProvider.useCallback[publishExamMarks]"], [
        upsertExamMarks
    ]);
    const createHomework = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[createHomework]": (input)=>{
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isAdminRole"])(state.activeRole) && state.activeRole !== 'TEACHER') {
                return {
                    ok: false,
                    error: 'Only Teachers and Admins can publish homework.'
                };
            }
            if (input.schoolId !== state.activeSchoolId) {
                return {
                    ok: false,
                    error: 'Homework can only be published for the active campus.'
                };
            }
            const actorStaff = state.currentUser ? findStaffMemberForUser(state.currentUser, state.staffMembers, state.activeSchoolId) : state.activeRole === 'TEACHER' ? state.staffMembers.find({
                "TenantProvider.useCallback[createHomework]": (s)=>s.schoolId === state.activeSchoolId && s.roleTitle === 'Teacher'
            }["TenantProvider.useCallback[createHomework]"]) ?? state.staffMembers.find({
                "TenantProvider.useCallback[createHomework]": (s)=>s.schoolId === state.activeSchoolId
            }["TenantProvider.useCallback[createHomework]"]) ?? null : null;
            const campusMap = state.classSectionsBySchool[state.activeSchoolId];
            const campusClasses = campusMap ? Object.keys(campusMap) : undefined;
            const allowedClasses = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$homework$2d$access$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["resolveAssignableClassesForHomework"])({
                role: state.activeRole,
                schoolId: state.activeSchoolId,
                staffMember: actorStaff,
                staffMembers: state.staffMembers,
                currentUser: state.currentUser,
                campusClasses
            });
            if (state.activeRole === 'TEACHER' && allowedClasses.length === 0) {
                return {
                    ok: false,
                    error: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$homework$2d$access$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["TEACHER_NO_CLASSES_MESSAGE"]
                };
            }
            const normalizedClass = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(input.className);
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$homework$2d$access$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canAssignHomeworkToClass"])(state.activeRole, input.className, allowedClasses)) {
                return {
                    ok: false,
                    error: state.activeRole === 'TEACHER' ? 'You can only assign homework to your assigned class(es).' : 'Selected class is not available in the active campus.'
                };
            }
            const normalizedSection = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeSectionName"])(input.section) || input.section.trim();
            if (state.activeRole === 'TEACHER') {
                const assignedSections = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$homework$2d$access$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["resolveTeacherAssignedSections"])(state.activeRole, state.activeSchoolId, actorStaff);
                if (assignedSections.length > 0 && !assignedSections.some({
                    "TenantProvider.useCallback[createHomework]": (sec)=>sec.toLowerCase() === normalizedSection.toLowerCase()
                }["TenantProvider.useCallback[createHomework]"])) {
                    return {
                        ok: false,
                        error: 'You can only assign homework to your assigned section(s).'
                    };
                }
            }
            const todayIso = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getTodayIsoDate"])();
            if (input.dueDate !== todayIso) {
                return {
                    ok: false,
                    error: `Homework can only be published for today's date (${todayIso}). Past or future dates are not allowed.`
                };
            }
            if (input.attachmentDataUrl) {
                if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$pdf$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isValidPdfDataUrl"])(input.attachmentDataUrl)) {
                    return {
                        ok: false,
                        error: 'Attached worksheet must be a valid PDF (.pdf) document.'
                    };
                }
                if (typeof input.attachmentFileSize === 'number' && input.attachmentFileSize > __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$pdf$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MAX_HOMEWORK_PDF_BYTES"]) {
                    return {
                        ok: false,
                        error: 'Attached PDF worksheet exceeds the 2 MB limit.'
                    };
                }
            }
            const resolvedAttachmentFileName = input.attachmentFileName?.trim() || undefined;
            const resolvedAttachmentLabel = input.attachmentName?.trim() || resolvedAttachmentFileName || undefined;
            const created = {
                id: `hw-item-${Date.now()}`,
                schoolId: state.activeSchoolId,
                className: normalizedClass,
                section: normalizedSection,
                subject: input.subject,
                title: input.title.trim(),
                instructions: input.instructions.trim(),
                dueDate: todayIso,
                attachmentName: resolvedAttachmentLabel,
                attachmentFileName: resolvedAttachmentFileName,
                attachmentFileSize: typeof input.attachmentFileSize === 'number' ? input.attachmentFileSize : undefined,
                attachmentDataUrl: input.attachmentDataUrl || undefined,
                assignedBy: input.assignedBy.trim(),
                createdAt: new Date().toISOString(),
                completedStudentIds: []
            };
            setState({
                "TenantProvider.useCallback[createHomework]": (prev)=>({
                        ...prev,
                        homeworkItems: [
                            created,
                            ...prev.homeworkItems
                        ]
                    })
            }["TenantProvider.useCallback[createHomework]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: 'Homework assigned for today',
                description: `"${created.title}" published to ${created.className} · ${created.section} (${created.subject})${created.attachmentFileName ? ` with ${created.attachmentFileName}` : ''}.`,
                variant: 'success'
            });
            return {
                ok: true,
                homework: created
            };
        }
    }["TenantProvider.useCallback[createHomework]"], [
        state.activeRole,
        state.activeSchoolId,
        state.currentUser,
        state.staffMembers,
        state.classSectionsBySchool
    ]);
    const toggleHomeworkComplete = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[toggleHomeworkComplete]": (homeworkId, studentId)=>{
            let isNowCompleted = false;
            let hwTitle = '';
            setState({
                "TenantProvider.useCallback[toggleHomeworkComplete]": (prev)=>({
                        ...prev,
                        homeworkItems: prev.homeworkItems.map({
                            "TenantProvider.useCallback[toggleHomeworkComplete]": (item)=>{
                                if (item.id !== homeworkId) return item;
                                hwTitle = item.title;
                                const alreadyDone = item.completedStudentIds.includes(studentId);
                                isNowCompleted = !alreadyDone;
                                return {
                                    ...item,
                                    completedStudentIds: alreadyDone ? item.completedStudentIds.filter({
                                        "TenantProvider.useCallback[toggleHomeworkComplete]": (id)=>id !== studentId
                                    }["TenantProvider.useCallback[toggleHomeworkComplete]"]) : [
                                        ...item.completedStudentIds,
                                        studentId
                                    ]
                                };
                            }
                        }["TenantProvider.useCallback[toggleHomeworkComplete]"])
                    })
            }["TenantProvider.useCallback[toggleHomeworkComplete]"]);
            if (hwTitle) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: isNowCompleted ? 'Homework marked completed' : 'Homework marked pending',
                    description: `"${hwTitle}" status updated and saved.`,
                    variant: isNowCompleted ? 'success' : 'info'
                });
            }
        }
    }["TenantProvider.useCallback[toggleHomeworkComplete]"], []);
    const submitStudentHomeworkPdf = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[submitStudentHomeworkPdf]": (input)=>{
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$pdf$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isValidPdfDataUrl"])(input.dataUrl)) {
                return {
                    ok: false,
                    error: 'Only valid PDF (.pdf) documents can be uploaded.'
                };
            }
            if (input.fileSize <= 0 || input.fileSize > __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$pdf$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MAX_HOMEWORK_PDF_BYTES"]) {
                return {
                    ok: false,
                    error: 'PDF file must be non-empty and under 2 MB.'
                };
            }
            const key = `${input.homeworkId}_${input.studentId}`;
            const submission = {
                key,
                homeworkId: input.homeworkId,
                studentId: input.studentId,
                schoolId: input.schoolId,
                studentName: input.studentName.trim(),
                admissionNo: input.admissionNo.trim(),
                fileName: input.fileName.trim(),
                fileSize: input.fileSize,
                dataUrl: input.dataUrl,
                submittedAt: new Date().toISOString()
            };
            setState({
                "TenantProvider.useCallback[submitStudentHomeworkPdf]": (prev)=>({
                        ...prev,
                        studentSubmissions: {
                            ...prev.studentSubmissions,
                            [key]: submission
                        },
                        homeworkItems: prev.homeworkItems.map({
                            "TenantProvider.useCallback[submitStudentHomeworkPdf]": (hw)=>{
                                if (hw.id !== input.homeworkId) return hw;
                                if (hw.completedStudentIds.includes(input.studentId)) return hw;
                                return {
                                    ...hw,
                                    completedStudentIds: [
                                        ...hw.completedStudentIds,
                                        input.studentId
                                    ]
                                };
                            }
                        }["TenantProvider.useCallback[submitStudentHomeworkPdf]"])
                    })
            }["TenantProvider.useCallback[submitStudentHomeworkPdf]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: 'Homework PDF uploaded',
                description: `${submission.fileName} saved and marked completed for your assignment.`,
                variant: 'success'
            });
            return {
                ok: true,
                submission
            };
        }
    }["TenantProvider.useCallback[submitStudentHomeworkPdf]"], [
        state.activeRole
    ]);
    const removeStudentHomeworkPdf = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[removeStudentHomeworkPdf]": (homeworkId, studentId)=>{
            const key = `${homeworkId}_${studentId}`;
            let removedFile = '';
            setState({
                "TenantProvider.useCallback[removeStudentHomeworkPdf]": (prev)=>{
                    const existing = prev.studentSubmissions[key];
                    if (!existing) return prev;
                    removedFile = existing.fileName;
                    const nextSubmissions = {
                        ...prev.studentSubmissions
                    };
                    delete nextSubmissions[key];
                    return {
                        ...prev,
                        studentSubmissions: nextSubmissions
                    };
                }
            }["TenantProvider.useCallback[removeStudentHomeworkPdf]"]);
            if (removedFile) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: 'Uploaded PDF removed',
                    description: `${removedFile} was removed from your homework submission.`,
                    variant: 'info'
                });
            }
        }
    }["TenantProvider.useCallback[removeStudentHomeworkPdf]"], []);
    const addCalendarEvent = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[addCalendarEvent]": (input)=>{
            const created = {
                id: `cal-${Date.now()}`,
                schoolId: input.schoolId,
                title: input.title.trim(),
                category: input.category,
                startDate: input.startDate,
                endDate: input.endDate || input.startDate,
                description: input.description.trim()
            };
            setState({
                "TenantProvider.useCallback[addCalendarEvent]": (prev)=>({
                        ...prev,
                        calendarEvents: [
                            ...prev.calendarEvents,
                            created
                        ]
                    })
            }["TenantProvider.useCallback[addCalendarEvent]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: 'Calendar event added',
                description: `"${created.title}" (${created.category}) scheduled on the yearly calendar.`,
                variant: 'success'
            });
            return created;
        }
    }["TenantProvider.useCallback[addCalendarEvent]"], []);
    const deleteCalendarEvent = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[deleteCalendarEvent]": (eventId)=>{
            let removedTitle = '';
            setState({
                "TenantProvider.useCallback[deleteCalendarEvent]": (prev)=>{
                    const target = prev.calendarEvents.find({
                        "TenantProvider.useCallback[deleteCalendarEvent].target": (e)=>e.id === eventId
                    }["TenantProvider.useCallback[deleteCalendarEvent].target"]);
                    if (target) removedTitle = target.title;
                    return {
                        ...prev,
                        calendarEvents: prev.calendarEvents.filter({
                            "TenantProvider.useCallback[deleteCalendarEvent]": (e)=>e.id !== eventId
                        }["TenantProvider.useCallback[deleteCalendarEvent]"])
                    };
                }
            }["TenantProvider.useCallback[deleteCalendarEvent]"]);
            if (removedTitle) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: 'Calendar event removed',
                    description: `"${removedTitle}" was deleted from the campus calendar.`,
                    variant: 'info'
                });
            }
        }
    }["TenantProvider.useCallback[deleteCalendarEvent]"], []);
    const createLessonPlan = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[createLessonPlan]": (input)=>{
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canCreateLessonPlans"])(state.activeRole)) {
                return {
                    ok: false,
                    error: 'Only Teachers, Principals, and Super Admins can create lesson plans.'
                };
            }
            if (input.attachmentDataUrl) {
                if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$pdf$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isValidPdfDataUrl"])(input.attachmentDataUrl)) {
                    return {
                        ok: false,
                        error: 'Attached lesson plan document must be a valid PDF (.pdf) file.'
                    };
                }
                if (typeof input.attachmentFileSize === 'number' && input.attachmentFileSize > __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$pdf$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MAX_HOMEWORK_PDF_BYTES"]) {
                    return {
                        ok: false,
                        error: 'Attached lesson plan PDF exceeds the 2 MB limit.'
                    };
                }
            }
            const resolvedFileName = input.attachmentFileName?.trim() || undefined;
            const actorStaff = state.currentUser ? findStaffMemberForUser(state.currentUser, state.staffMembers, state.activeSchoolId) : state.activeRole === 'TEACHER' ? state.staffMembers.find({
                "TenantProvider.useCallback[createLessonPlan]": (s)=>s.schoolId === state.activeSchoolId && s.roleTitle === 'Teacher'
            }["TenantProvider.useCallback[createLessonPlan]"]) ?? null : null;
            const nowIso = new Date().toISOString();
            const isManager = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canManageLessonPlans"])(state.activeRole);
            const created = {
                id: `lp-${Date.now()}`,
                schoolId: input.schoolId,
                teacherName: input.teacherName.trim(),
                teacherId: input.teacherId ?? actorStaff?.id ?? state.currentUser?.staffId,
                authorEmail: input.authorEmail ?? state.currentUser?.email ?? actorStaff?.email,
                createdBy: input.createdBy ?? state.currentUser?.id,
                className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(input.className),
                section: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeSectionName"])(input.section) || input.section.trim(),
                subject: input.subject.trim(),
                weekLabel: input.weekLabel.trim(),
                targetDate: input.targetDate,
                topic: input.topic.trim(),
                objectives: input.objectives.trim(),
                teachingMethod: input.teachingMethod.trim(),
                resources: input.resources?.trim() || undefined,
                attachmentFileName: resolvedFileName,
                attachmentFileSize: typeof input.attachmentFileSize === 'number' ? input.attachmentFileSize : undefined,
                attachmentDataUrl: input.attachmentDataUrl || undefined,
                status: 'Planned',
                adminReviewed: isManager,
                adminNote: isManager ? 'Created and approved by Admin.' : undefined,
                createdAt: nowIso,
                updatedAt: nowIso
            };
            setState({
                "TenantProvider.useCallback[createLessonPlan]": (prev)=>({
                        ...prev,
                        lessonPlans: [
                            created,
                            ...prev.lessonPlans
                        ]
                    })
            }["TenantProvider.useCallback[createLessonPlan]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: 'Lesson plan created',
                description: `"${created.topic}" added for ${created.className} · ${created.section} (${created.subject})${created.attachmentFileName ? ` with ${created.attachmentFileName}` : ''}.`,
                variant: 'success'
            });
            return {
                ok: true,
                lessonPlan: created
            };
        }
    }["TenantProvider.useCallback[createLessonPlan]"], [
        state.activeRole,
        state.activeSchoolId,
        state.currentUser,
        state.staffMembers
    ]);
    const updateLessonPlan = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[updateLessonPlan]": (planId, input)=>{
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canCreateLessonPlans"])(state.activeRole)) {
                return {
                    ok: false,
                    error: 'Only Teachers, Principals, and Super Admins can edit lesson plans.'
                };
            }
            const existingPlan = state.lessonPlans.find({
                "TenantProvider.useCallback[updateLessonPlan].existingPlan": (plan)=>plan.id === planId
            }["TenantProvider.useCallback[updateLessonPlan].existingPlan"]);
            if (!existingPlan) {
                return {
                    ok: false,
                    error: 'Lesson plan not found.'
                };
            }
            const actorStaff = state.currentUser ? findStaffMemberForUser(state.currentUser, state.staffMembers, state.activeSchoolId) : state.activeRole === 'TEACHER' ? state.staffMembers.find({
                "TenantProvider.useCallback[updateLessonPlan]": (s)=>s.schoolId === state.activeSchoolId && s.roleTitle === 'Teacher'
            }["TenantProvider.useCallback[updateLessonPlan]"]) ?? state.staffMembers.find({
                "TenantProvider.useCallback[updateLessonPlan]": (s)=>s.schoolId === state.activeSchoolId
            }["TenantProvider.useCallback[updateLessonPlan]"]) ?? null : null;
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canEditLessonPlan"])(existingPlan, {
                role: state.activeRole,
                activeSchoolId: state.activeSchoolId,
                currentUser: state.currentUser,
                currentStaffMember: actorStaff
            })) {
                return {
                    ok: false,
                    error: 'You do not have permission to edit this lesson plan.'
                };
            }
            const normalizedClass = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(input.className);
            const normalizedSection = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeSectionName"])(input.section) || input.section.trim();
            if (state.activeRole === 'TEACHER') {
                const assignedClasses = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeAssignedClasses"])(actorStaff?.assignedClasses);
                if (assignedClasses.length === 0) {
                    return {
                        ok: false,
                        error: 'No classes are assigned to your profile yet.'
                    };
                }
                if (!assignedClasses.includes(normalizedClass)) {
                    return {
                        ok: false,
                        error: 'You can only update lesson plans within your assigned class(es).'
                    };
                }
                const assignedSections = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeAssignedSections"])(actorStaff?.assignedSections);
                if (assignedSections.length > 0 && !assignedSections.some({
                    "TenantProvider.useCallback[updateLessonPlan]": (sec)=>sec.toLowerCase() === normalizedSection.toLowerCase()
                }["TenantProvider.useCallback[updateLessonPlan]"])) {
                    return {
                        ok: false,
                        error: 'You can only update lesson plans within your assigned section(s).'
                    };
                }
            }
            if (input.weekLabel.trim().length < 2) {
                return {
                    ok: false,
                    error: 'Specify a week label (e.g., Week 15).'
                };
            }
            if (!input.targetDate) {
                return {
                    ok: false,
                    error: 'Select a target delivery date.'
                };
            }
            if (input.topic.trim().length < 3) {
                return {
                    ok: false,
                    error: 'Enter a lesson topic (at least 3 characters).'
                };
            }
            if (input.objectives.trim().length < 8) {
                return {
                    ok: false,
                    error: 'Describe the learning objectives (at least 8 characters).'
                };
            }
            if (input.teachingMethod.trim().length < 5) {
                return {
                    ok: false,
                    error: 'Enter the planned teaching method or classroom activity.'
                };
            }
            let nextAttachmentFileName = existingPlan.attachmentFileName;
            let nextAttachmentFileSize = existingPlan.attachmentFileSize;
            let nextAttachmentDataUrl = existingPlan.attachmentDataUrl;
            if (input.removeAttachment || input.attachmentDataUrl === null) {
                nextAttachmentFileName = undefined;
                nextAttachmentFileSize = undefined;
                nextAttachmentDataUrl = undefined;
            } else if (typeof input.attachmentDataUrl === 'string' && input.attachmentDataUrl.length > 0) {
                if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$pdf$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isValidPdfDataUrl"])(input.attachmentDataUrl)) {
                    return {
                        ok: false,
                        error: 'Attached lesson plan document must be a valid PDF (.pdf) file.'
                    };
                }
                if (typeof input.attachmentFileSize === 'number' && input.attachmentFileSize > __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$pdf$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MAX_HOMEWORK_PDF_BYTES"]) {
                    return {
                        ok: false,
                        error: 'Attached lesson plan PDF exceeds the 2 MB limit.'
                    };
                }
                nextAttachmentFileName = input.attachmentFileName?.trim() || existingPlan.attachmentFileName;
                nextAttachmentFileSize = typeof input.attachmentFileSize === 'number' ? input.attachmentFileSize : existingPlan.attachmentFileSize;
                nextAttachmentDataUrl = input.attachmentDataUrl;
            }
            const nowIso = new Date().toISOString();
            const campusName = state.schools.find({
                "TenantProvider.useCallback[updateLessonPlan]": (s)=>s.id === state.activeSchoolId
            }["TenantProvider.useCallback[updateLessonPlan]"])?.adminName ?? 'Campus Admin';
            const editorName = state.currentUser?.name ?? actorStaff?.name ?? ((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canManageLessonPlans"])(state.activeRole) ? campusName : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROLE_META"][state.activeRole].personaName);
            const updatedPlan = {
                ...existingPlan,
                className: normalizedClass,
                section: normalizedSection,
                subject: input.subject.trim() || existingPlan.subject,
                weekLabel: input.weekLabel.trim(),
                targetDate: input.targetDate,
                topic: input.topic.trim(),
                objectives: input.objectives.trim(),
                teachingMethod: input.teachingMethod.trim(),
                resources: input.resources?.trim() || undefined,
                status: input.status ?? existingPlan.status,
                attachmentFileName: nextAttachmentFileName,
                attachmentFileSize: nextAttachmentFileSize,
                attachmentDataUrl: nextAttachmentDataUrl,
                updatedAt: nowIso,
                lastEditedAt: nowIso,
                lastEditedBy: editorName
            };
            setState({
                "TenantProvider.useCallback[updateLessonPlan]": (prev)=>({
                        ...prev,
                        lessonPlans: prev.lessonPlans.map({
                            "TenantProvider.useCallback[updateLessonPlan]": (plan)=>plan.id === planId ? updatedPlan : plan
                        }["TenantProvider.useCallback[updateLessonPlan]"])
                    })
            }["TenantProvider.useCallback[updateLessonPlan]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: 'Lesson plan updated',
                description: `"${updatedPlan.topic}" saved for ${updatedPlan.className} · ${updatedPlan.section} (${updatedPlan.subject}).`,
                variant: 'success'
            });
            return {
                ok: true,
                lessonPlan: updatedPlan
            };
        }
    }["TenantProvider.useCallback[updateLessonPlan]"], [
        state.activeRole,
        state.activeSchoolId,
        state.currentUser,
        state.lessonPlans,
        state.schools,
        state.staffMembers
    ]);
    const updateLessonPlanStatus = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[updateLessonPlanStatus]": (planId, status)=>{
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canCreateLessonPlans"])(state.activeRole)) return;
            const targetPlan = state.lessonPlans.find({
                "TenantProvider.useCallback[updateLessonPlanStatus].targetPlan": (plan)=>plan.id === planId
            }["TenantProvider.useCallback[updateLessonPlanStatus].targetPlan"]);
            if (!targetPlan) return;
            const actorStaff = state.currentUser ? findStaffMemberForUser(state.currentUser, state.staffMembers, state.activeSchoolId) : state.activeRole === 'TEACHER' ? state.staffMembers.find({
                "TenantProvider.useCallback[updateLessonPlanStatus]": (s)=>s.schoolId === state.activeSchoolId && s.roleTitle === 'Teacher'
            }["TenantProvider.useCallback[updateLessonPlanStatus]"]) ?? state.staffMembers.find({
                "TenantProvider.useCallback[updateLessonPlanStatus]": (s)=>s.schoolId === state.activeSchoolId
            }["TenantProvider.useCallback[updateLessonPlanStatus]"]) ?? null : null;
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canEditLessonPlan"])(targetPlan, {
                role: state.activeRole,
                activeSchoolId: state.activeSchoolId,
                currentUser: state.currentUser,
                currentStaffMember: actorStaff
            })) {
                return;
            }
            const nowIso = new Date().toISOString();
            setState({
                "TenantProvider.useCallback[updateLessonPlanStatus]": (prev)=>({
                        ...prev,
                        lessonPlans: prev.lessonPlans.map({
                            "TenantProvider.useCallback[updateLessonPlanStatus]": (plan)=>plan.id === planId ? {
                                    ...plan,
                                    status,
                                    updatedAt: nowIso,
                                    lastEditedAt: nowIso
                                } : plan
                        }["TenantProvider.useCallback[updateLessonPlanStatus]"])
                    })
            }["TenantProvider.useCallback[updateLessonPlanStatus]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: `Lesson plan marked ${status}`,
                description: `"${targetPlan.topic}" progress updated.`,
                variant: 'info'
            });
        }
    }["TenantProvider.useCallback[updateLessonPlanStatus]"], [
        state.activeRole,
        state.activeSchoolId,
        state.currentUser,
        state.lessonPlans,
        state.staffMembers
    ]);
    const reviewLessonPlan = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[reviewLessonPlan]": (planId, adminNote)=>{
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canManageLessonPlans"])(state.activeRole)) return;
            const targetPlan = state.lessonPlans.find({
                "TenantProvider.useCallback[reviewLessonPlan].targetPlan": (plan)=>plan.id === planId && plan.schoolId === state.activeSchoolId
            }["TenantProvider.useCallback[reviewLessonPlan].targetPlan"]);
            if (!targetPlan) return;
            setState({
                "TenantProvider.useCallback[reviewLessonPlan]": (prev)=>({
                        ...prev,
                        lessonPlans: prev.lessonPlans.map({
                            "TenantProvider.useCallback[reviewLessonPlan]": (plan)=>{
                                if (plan.id !== planId) return plan;
                                return {
                                    ...plan,
                                    adminReviewed: true,
                                    adminNote: adminNote?.trim() || plan.adminNote || 'Reviewed and approved by Campus Admin.'
                                };
                            }
                        }["TenantProvider.useCallback[reviewLessonPlan]"])
                    })
            }["TenantProvider.useCallback[reviewLessonPlan]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: 'Lesson plan marked reviewed',
                description: `Feedback recorded for "${targetPlan.topic}".`,
                variant: 'success'
            });
        }
    }["TenantProvider.useCallback[reviewLessonPlan]"], [
        state.activeRole,
        state.activeSchoolId,
        state.lessonPlans
    ]);
    /* ---------------- TRANSPORT & DRIVERS MUTATIONS ---------------- */ const addDriver = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[addDriver]": (input)=>{
            const transportType = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeDriverTransportType"])(input.transportType, input.vanType);
            const vanType = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toLegacyVanType"])(transportType);
            const allowSalary = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canViewFinancials"])(state.activeRole);
            const monthlySalary = transportType === 'OUTSOURCED' ? 0 : allowSalary ? Math.max(0, Math.round(Number(input.monthlySalary) || 0)) : 0;
            const newDriver = {
                id: `drv-${Date.now()}`,
                schoolId: input.schoolId,
                driverName: input.driverName.trim(),
                contactNo: input.contactNo.trim(),
                transportType,
                vanType,
                vanName: input.vanName.trim(),
                vehicleNumber: input.vehicleNumber.trim().toUpperCase(),
                routeArea: input.routeArea?.trim() || undefined,
                monthlySalary,
                assignedStudentsCount: typeof input.assignedStudentsCount === 'number' && Number.isFinite(input.assignedStudentsCount) ? Math.max(0, Math.round(input.assignedStudentsCount)) : undefined,
                status: input.status ?? 'ACTIVE',
                createdAt: new Date().toISOString()
            };
            setState({
                "TenantProvider.useCallback[addDriver]": (prev)=>({
                        ...prev,
                        drivers: [
                            newDriver,
                            ...prev.drivers
                        ]
                    })
            }["TenantProvider.useCallback[addDriver]"]);
            const vanLabel = transportType === 'SCHOOL_VAN' ? 'School Van' : 'Outsourced (Parent-Managed)';
            setToast({
                id: `toast-${Date.now()}`,
                title: `Driver ${newDriver.driverName} added`,
                description: `${vanLabel} · ${newDriver.vanName} (${newDriver.vehicleNumber}) saved to campus transport roster.`,
                variant: 'success'
            });
            return newDriver;
        }
    }["TenantProvider.useCallback[addDriver]"], [
        state.activeRole
    ]);
    const updateDriver = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[updateDriver]": (driverId, updates)=>{
            let updatedName = '';
            let updatedPlate = '';
            const allowSalary = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canViewFinancials"])(state.activeRole);
            setState({
                "TenantProvider.useCallback[updateDriver]": (prev)=>({
                        ...prev,
                        drivers: prev.drivers.map({
                            "TenantProvider.useCallback[updateDriver]": (drv)=>{
                                if (drv.id !== driverId) return drv;
                                const nextTransportType = updates.transportType !== undefined || updates.vanType !== undefined ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeDriverTransportType"])(updates.transportType, updates.vanType) : drv.transportType;
                                const nextVanType = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toLegacyVanType"])(nextTransportType);
                                const nextMonthlySalary = nextTransportType === 'OUTSOURCED' ? 0 : allowSalary && updates.monthlySalary !== undefined ? Math.max(0, Math.round(Number(updates.monthlySalary) || 0)) : drv.monthlySalary ?? 0;
                                const next = {
                                    ...drv,
                                    driverName: updates.driverName !== undefined ? updates.driverName.trim() : drv.driverName,
                                    contactNo: updates.contactNo !== undefined ? updates.contactNo.trim() : drv.contactNo,
                                    transportType: nextTransportType,
                                    vanType: nextVanType,
                                    vanName: updates.vanName !== undefined ? updates.vanName.trim() : drv.vanName,
                                    vehicleNumber: updates.vehicleNumber !== undefined ? updates.vehicleNumber.trim().toUpperCase() : drv.vehicleNumber,
                                    routeArea: updates.routeArea !== undefined ? updates.routeArea.trim() || undefined : drv.routeArea,
                                    monthlySalary: nextMonthlySalary,
                                    assignedStudentsCount: updates.assignedStudentsCount !== undefined ? Math.max(0, Math.round(updates.assignedStudentsCount)) : drv.assignedStudentsCount,
                                    status: updates.status ?? drv.status
                                };
                                updatedName = next.driverName;
                                updatedPlate = next.vehicleNumber;
                                return next;
                            }
                        }["TenantProvider.useCallback[updateDriver]"])
                    })
            }["TenantProvider.useCallback[updateDriver]"]);
            if (updatedName) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: `Driver ${updatedName} updated`,
                    description: `Vehicle ${updatedPlate} details saved to local workspace.`,
                    variant: 'success'
                });
            }
        }
    }["TenantProvider.useCallback[updateDriver]"], [
        state.activeRole
    ]);
    const deleteDriver = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[deleteDriver]": (driverId)=>{
            let removedName = '';
            let removedPlate = '';
            setState({
                "TenantProvider.useCallback[deleteDriver]": (prev)=>{
                    const target = prev.drivers.find({
                        "TenantProvider.useCallback[deleteDriver].target": (d)=>d.id === driverId
                    }["TenantProvider.useCallback[deleteDriver].target"]);
                    if (target) {
                        removedName = target.driverName;
                        removedPlate = target.vehicleNumber;
                    }
                    return {
                        ...prev,
                        drivers: prev.drivers.filter({
                            "TenantProvider.useCallback[deleteDriver]": (d)=>d.id !== driverId
                        }["TenantProvider.useCallback[deleteDriver]"]),
                        driverPayslips: prev.driverPayslips.filter({
                            "TenantProvider.useCallback[deleteDriver]": (p)=>p.driverId !== driverId
                        }["TenantProvider.useCallback[deleteDriver]"]),
                        students: prev.students.map({
                            "TenantProvider.useCallback[deleteDriver]": (stu)=>stu.assignedDriverId === driverId ? {
                                    ...stu,
                                    assignedDriverId: null
                                } : stu
                        }["TenantProvider.useCallback[deleteDriver]"])
                    };
                }
            }["TenantProvider.useCallback[deleteDriver]"]);
            if (removedName) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: `Driver ${removedName} removed`,
                    description: `Vehicle ${removedPlate} was removed from campus transport directory.`,
                    variant: 'info'
                });
            }
        }
    }["TenantProvider.useCallback[deleteDriver]"], []);
    const assignStudentToDriver = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[assignStudentToDriver]": (studentId, driverId)=>{
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isAdminRole"])(state.activeRole)) {
                return {
                    ok: false,
                    error: 'Only Campus Administration can assign or remove student transport.'
                };
            }
            const targetStudent = state.students.find({
                "TenantProvider.useCallback[assignStudentToDriver].targetStudent": (s)=>s.id === studentId
            }["TenantProvider.useCallback[assignStudentToDriver].targetStudent"]);
            if (!targetStudent) {
                return {
                    ok: false,
                    error: 'Student record not found.'
                };
            }
            const targetDriver = driverId && driverId.trim() ? state.drivers.find({
                "TenantProvider.useCallback[assignStudentToDriver]": (d)=>d.id === driverId.trim() && d.schoolId === targetStudent.schoolId
            }["TenantProvider.useCallback[assignStudentToDriver]"]) : null;
            if (driverId && driverId.trim() && !targetDriver) {
                return {
                    ok: false,
                    error: 'Selected driver/van was not found in this campus.'
                };
            }
            const nextDriverId = targetDriver ? targetDriver.id : null;
            setState({
                "TenantProvider.useCallback[assignStudentToDriver]": (prev)=>({
                        ...prev,
                        students: prev.students.map({
                            "TenantProvider.useCallback[assignStudentToDriver]": (s)=>s.id === studentId ? {
                                    ...s,
                                    assignedDriverId: nextDriverId
                                } : s
                        }["TenantProvider.useCallback[assignStudentToDriver]"])
                    })
            }["TenantProvider.useCallback[assignStudentToDriver]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: nextDriverId ? `Assigned ${targetStudent.name} to ${targetDriver?.vehicleNumber}` : `Removed transport assignment for ${targetStudent.name}`,
                description: nextDriverId ? `${targetDriver?.driverName} (${targetDriver?.vanName}) updated for ${targetStudent.className} · ${targetStudent.section}.` : 'Student marked as Self Pick-up / No School Transport.',
                variant: 'success'
            });
            return {
                ok: true
            };
        }
    }["TenantProvider.useCallback[assignStudentToDriver]"], [
        state.activeRole,
        state.students,
        state.drivers
    ]);
    /* ---------------- CAMPUS-SCOPED SUBJECTS & COURSES MUTATIONS ---------------- */ const addCustomSubject = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[addCustomSubject]": (subjectName)=>{
            if (state.activeRole === 'STUDENT_PARENT') {
                return {
                    ok: false,
                    error: 'Only Admins and Teachers can add subjects.'
                };
            }
            const cleaned = subjectName.trim().replace(/\s+/g, ' ');
            if (cleaned.length < 2) {
                return {
                    ok: false,
                    error: 'Enter a subject or course name (at least 2 characters).'
                };
            }
            if (cleaned.length > 60) {
                return {
                    ok: false,
                    error: 'Subject name must be 60 characters or fewer.'
                };
            }
            const school = state.schools.find({
                "TenantProvider.useCallback[addCustomSubject]": (s)=>s.id === state.activeSchoolId
            }["TenantProvider.useCallback[addCustomSubject]"]) ?? state.schools[0];
            const schoolId = school.id;
            const existingCustom = state.customSubjectsBySchool[schoolId] ?? [];
            const lower = cleaned.toLowerCase();
            const existingDefault = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_SUBJECTS"].find({
                "TenantProvider.useCallback[addCustomSubject].existingDefault": (s)=>s.toLowerCase() === lower
            }["TenantProvider.useCallback[addCustomSubject].existingDefault"]);
            if (existingDefault) {
                return {
                    ok: false,
                    error: `"${existingDefault}" is already included in the core subjects list.`
                };
            }
            const existingAdded = existingCustom.find({
                "TenantProvider.useCallback[addCustomSubject].existingAdded": (s)=>s.toLowerCase() === lower
            }["TenantProvider.useCallback[addCustomSubject].existingAdded"]);
            if (existingAdded) {
                return {
                    ok: false,
                    error: `"${existingAdded}" has already been added for ${school.name}.`
                };
            }
            setState({
                "TenantProvider.useCallback[addCustomSubject]": (prev)=>{
                    const currentList = prev.customSubjectsBySchool[schoolId] ?? [];
                    if (currentList.some({
                        "TenantProvider.useCallback[addCustomSubject]": (s)=>s.toLowerCase() === lower
                    }["TenantProvider.useCallback[addCustomSubject]"])) {
                        return prev;
                    }
                    return {
                        ...prev,
                        customSubjectsBySchool: {
                            ...prev.customSubjectsBySchool,
                            [schoolId]: [
                                ...currentList,
                                cleaned
                            ]
                        }
                    };
                }
            }["TenantProvider.useCallback[addCustomSubject]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: `Subject "${cleaned}" added`,
                description: `Saved for ${school.name} and immediately selectable across all modules.`,
                variant: 'success'
            });
            return {
                ok: true,
                subject: cleaned
            };
        }
    }["TenantProvider.useCallback[addCustomSubject]"], [
        state.activeRole,
        state.activeSchoolId,
        state.customSubjectsBySchool,
        state.schools
    ]);
    const removeCustomSubject = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[removeCustomSubject]": (subjectName)=>{
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isAdminRole"])(state.activeRole)) {
                return false;
            }
            const targetLower = subjectName.trim().toLowerCase();
            if (__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_SUBJECTS"].some({
                "TenantProvider.useCallback[removeCustomSubject]": (s)=>s.toLowerCase() === targetLower
            }["TenantProvider.useCallback[removeCustomSubject]"])) {
                return false;
            }
            const school = state.schools.find({
                "TenantProvider.useCallback[removeCustomSubject]": (s)=>s.id === state.activeSchoolId
            }["TenantProvider.useCallback[removeCustomSubject]"]) ?? state.schools[0];
            const schoolId = school.id;
            const currentList = state.customSubjectsBySchool[schoolId] ?? [];
            const match = currentList.find({
                "TenantProvider.useCallback[removeCustomSubject].match": (s)=>s.toLowerCase() === targetLower
            }["TenantProvider.useCallback[removeCustomSubject].match"]);
            if (!match) return false;
            setState({
                "TenantProvider.useCallback[removeCustomSubject]": (prev)=>{
                    const list = prev.customSubjectsBySchool[schoolId] ?? [];
                    const filtered = list.filter({
                        "TenantProvider.useCallback[removeCustomSubject].filtered": (s)=>s.toLowerCase() !== targetLower
                    }["TenantProvider.useCallback[removeCustomSubject].filtered"]);
                    const nextMap = {
                        ...prev.customSubjectsBySchool
                    };
                    if (filtered.length > 0) {
                        nextMap[schoolId] = filtered;
                    } else {
                        delete nextMap[schoolId];
                    }
                    return {
                        ...prev,
                        customSubjectsBySchool: nextMap
                    };
                }
            }["TenantProvider.useCallback[removeCustomSubject]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: `Custom subject "${match}" removed`,
                description: `Removed from ${school.name} custom courses list.`,
                variant: 'info'
            });
            return true;
        }
    }["TenantProvider.useCallback[removeCustomSubject]"], [
        state.activeRole,
        state.activeSchoolId,
        state.customSubjectsBySchool,
        state.schools
    ]);
    /* ---------------- CAMPUS-SCOPED DYNAMIC CLASS SECTIONS MUTATIONS ---------------- */ const addClassSection = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[addClassSection]": (className, sectionName)=>{
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canManageSections"])(state.activeRole)) {
                return {
                    ok: false,
                    error: 'Only Principals and Admin Staff can add new class sections.'
                };
            }
            const normalizedName = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeSectionName"])(sectionName);
            if (!normalizedName) {
                return {
                    ok: false,
                    error: 'Enter a section name (e.g., D or Section Blue).'
                };
            }
            if (normalizedName.length > 40) {
                return {
                    ok: false,
                    error: 'Section name must be 40 characters or fewer.'
                };
            }
            const school = state.schools.find({
                "TenantProvider.useCallback[addClassSection]": (s)=>s.id === state.activeSchoolId
            }["TenantProvider.useCallback[addClassSection]"]) ?? state.schools[0];
            const schoolId = school.id;
            const targetClass = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(className);
            const currentSchoolMap = state.classSectionsBySchool[schoolId] ?? buildSeededCampusSectionsMap();
            const existingList = currentSchoolMap[targetClass] ?? [
                ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_CLASS_SECTIONS"]
            ];
            const duplicate = existingList.find({
                "TenantProvider.useCallback[addClassSection].duplicate": (sec)=>sec.toLowerCase() === normalizedName.toLowerCase()
            }["TenantProvider.useCallback[addClassSection].duplicate"]);
            if (duplicate) {
                return {
                    ok: false,
                    error: `"${duplicate}" already exists in ${targetClass} for ${school.name}.`
                };
            }
            setState({
                "TenantProvider.useCallback[addClassSection]": (prev)=>{
                    const prevSchoolMap = prev.classSectionsBySchool[schoolId] ?? buildSeededCampusSectionsMap();
                    const prevList = prevSchoolMap[targetClass] ?? [
                        ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_CLASS_SECTIONS"]
                    ];
                    if (prevList.some({
                        "TenantProvider.useCallback[addClassSection]": (sec)=>sec.toLowerCase() === normalizedName.toLowerCase()
                    }["TenantProvider.useCallback[addClassSection]"])) {
                        return prev;
                    }
                    return {
                        ...prev,
                        classSectionsBySchool: {
                            ...prev.classSectionsBySchool,
                            [schoolId]: {
                                ...prevSchoolMap,
                                [targetClass]: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sortSectionLabels"])([
                                    ...prevList,
                                    normalizedName
                                ])
                            }
                        }
                    };
                }
            }["TenantProvider.useCallback[addClassSection]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: `${normalizedName} added to ${targetClass}`,
                description: `Saved for ${school.name} and immediately selectable across all modules.`,
                variant: 'success'
            });
            return {
                ok: true,
                normalizedName
            };
        }
    }["TenantProvider.useCallback[addClassSection]"], [
        state.activeRole,
        state.activeSchoolId,
        state.classSectionsBySchool,
        state.schools
    ]);
    const addSectionToClasses = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[addSectionToClasses]": (classNames, sectionName)=>{
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canManageSections"])(state.activeRole)) {
                return {
                    ok: false,
                    error: 'Only Principals and Admin Staff can add new class sections.'
                };
            }
            const normalizedName = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeSectionName"])(sectionName);
            if (!normalizedName) {
                return {
                    ok: false,
                    error: 'Enter a section name (e.g., D or Section Blue).'
                };
            }
            if (normalizedName.length > 40) {
                return {
                    ok: false,
                    error: 'Section name must be 40 characters or fewer.'
                };
            }
            const targets = classNames.length > 0 ? Array.from(new Set(classNames.map({
                "TenantProvider.useCallback[addSectionToClasses]": (c)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(c)
            }["TenantProvider.useCallback[addSectionToClasses]"]))) : [
                ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ALL_CLASS_OPTIONS"]
            ];
            const school = state.schools.find({
                "TenantProvider.useCallback[addSectionToClasses]": (s)=>s.id === state.activeSchoolId
            }["TenantProvider.useCallback[addSectionToClasses]"]) ?? state.schools[0];
            const schoolId = school.id;
            const currentSchoolMap = state.classSectionsBySchool[schoolId] ?? buildSeededCampusSectionsMap();
            const classesToAdd = targets.filter({
                "TenantProvider.useCallback[addSectionToClasses].classesToAdd": (cls)=>{
                    const list = currentSchoolMap[cls] ?? [
                        ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_CLASS_SECTIONS"]
                    ];
                    return !list.some({
                        "TenantProvider.useCallback[addSectionToClasses].classesToAdd": (sec)=>sec.toLowerCase() === normalizedName.toLowerCase()
                    }["TenantProvider.useCallback[addSectionToClasses].classesToAdd"]);
                }
            }["TenantProvider.useCallback[addSectionToClasses].classesToAdd"]);
            if (classesToAdd.length === 0) {
                return {
                    ok: false,
                    error: targets.length === 1 ? `"${normalizedName}" already exists in ${targets[0]}.` : `"${normalizedName}" already exists in all selected classes.`
                };
            }
            setState({
                "TenantProvider.useCallback[addSectionToClasses]": (prev)=>{
                    const prevSchoolMap = prev.classSectionsBySchool[schoolId] ?? buildSeededCampusSectionsMap();
                    const updatedSchoolMap = {
                        ...prevSchoolMap
                    };
                    for (const cls of classesToAdd){
                        const prevList = updatedSchoolMap[cls] ?? [
                            ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_CLASS_SECTIONS"]
                        ];
                        updatedSchoolMap[cls] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sortSectionLabels"])([
                            ...prevList,
                            normalizedName
                        ]);
                    }
                    return {
                        ...prev,
                        classSectionsBySchool: {
                            ...prev.classSectionsBySchool,
                            [schoolId]: updatedSchoolMap
                        }
                    };
                }
            }["TenantProvider.useCallback[addSectionToClasses]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: `${normalizedName} added`,
                description: classesToAdd.length === 1 ? `Added to ${classesToAdd[0]} in ${school.name}.` : `Added to ${classesToAdd.length} classes in ${school.name}.`,
                variant: 'success'
            });
            return {
                ok: true,
                normalizedName
            };
        }
    }["TenantProvider.useCallback[addSectionToClasses]"], [
        state.activeRole,
        state.activeSchoolId,
        state.classSectionsBySchool,
        state.schools
    ]);
    const removeClassSection = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[removeClassSection]": (className, sectionName)=>{
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canManageSections"])(state.activeRole)) {
                return {
                    ok: false,
                    error: 'Only Principals and Admin Staff can manage class sections.'
                };
            }
            const school = state.schools.find({
                "TenantProvider.useCallback[removeClassSection]": (s)=>s.id === state.activeSchoolId
            }["TenantProvider.useCallback[removeClassSection]"]) ?? state.schools[0];
            const schoolId = school.id;
            const targetClass = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(className);
            const targetNormalized = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeSectionName"])(sectionName);
            const targetLower = targetNormalized.toLowerCase();
            const currentSchoolMap = state.classSectionsBySchool[schoolId] ?? buildSeededCampusSectionsMap();
            const existingList = currentSchoolMap[targetClass] ?? [
                ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_CLASS_SECTIONS"]
            ];
            const matched = existingList.find({
                "TenantProvider.useCallback[removeClassSection].matched": (sec)=>sec.toLowerCase() === targetLower
            }["TenantProvider.useCallback[removeClassSection].matched"]);
            if (!matched) {
                return {
                    ok: false,
                    error: 'Section not found in this class.'
                };
            }
            if (existingList.length <= 1) {
                return {
                    ok: false,
                    error: `${targetClass} must keep at least one active section.`
                };
            }
            const enrolledCount = state.students.filter({
                "TenantProvider.useCallback[removeClassSection]": (stu)=>stu.schoolId === schoolId && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(stu.className) === targetClass && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeSectionName"])(stu.section).toLowerCase() === targetLower
            }["TenantProvider.useCallback[removeClassSection]"]).length;
            if (enrolledCount > 0) {
                return {
                    ok: false,
                    error: `Cannot remove "${matched}" while ${enrolledCount} student${enrolledCount === 1 ? ' is' : 's are'} enrolled in ${targetClass} · ${matched}.`
                };
            }
            const assignedTeacher = state.staffMembers.find({
                "TenantProvider.useCallback[removeClassSection].assignedTeacher": (stf)=>stf.schoolId === schoolId && stf.roleTitle === 'Teacher' && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeAssignedClasses"])(stf.assignedClasses).includes(targetClass) && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeAssignedSections"])(stf.assignedSections).some({
                        "TenantProvider.useCallback[removeClassSection].assignedTeacher": (sec)=>sec.toLowerCase() === targetLower
                    }["TenantProvider.useCallback[removeClassSection].assignedTeacher"])
            }["TenantProvider.useCallback[removeClassSection].assignedTeacher"]);
            if (assignedTeacher) {
                return {
                    ok: false,
                    error: `Cannot remove "${matched}" while assigned to ${assignedTeacher.name} for ${targetClass}.`
                };
            }
            setState({
                "TenantProvider.useCallback[removeClassSection]": (prev)=>{
                    const prevSchoolMap = prev.classSectionsBySchool[schoolId] ?? buildSeededCampusSectionsMap();
                    const prevList = prevSchoolMap[targetClass] ?? [
                        ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_CLASS_SECTIONS"]
                    ];
                    const filtered = prevList.filter({
                        "TenantProvider.useCallback[removeClassSection].filtered": (sec)=>sec.toLowerCase() !== targetLower
                    }["TenantProvider.useCallback[removeClassSection].filtered"]);
                    if (filtered.length === 0) return prev;
                    return {
                        ...prev,
                        classSectionsBySchool: {
                            ...prev.classSectionsBySchool,
                            [schoolId]: {
                                ...prevSchoolMap,
                                [targetClass]: filtered
                            }
                        }
                    };
                }
            }["TenantProvider.useCallback[removeClassSection]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: `${matched} removed from ${targetClass}`,
                description: `Removed unused section from ${school.name}.`,
                variant: 'info'
            });
            return {
                ok: true
            };
        }
    }["TenantProvider.useCallback[removeClassSection]"], [
        state.activeRole,
        state.activeSchoolId,
        state.classSectionsBySchool,
        state.schools,
        state.students,
        state.staffMembers
    ]);
    /* ---------------- CAMPUS-SCOPED DYNAMIC HR STAFF ROLES MUTATIONS ---------------- */ const addStaffRole = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[addStaffRole]": (roleName)=>{
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canManageStaffRoles"])(state.activeRole)) {
                return {
                    ok: false,
                    error: 'Only Principals and Admin Staff can add new HR staff roles.'
                };
            }
            const normalized = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeStaffRoleName"])(roleName);
            if (!normalized) {
                return {
                    ok: false,
                    error: 'Enter a role name (e.g., Office Boy, Clerk, Watchman, Guard).'
                };
            }
            if (normalized.length > 40) {
                return {
                    ok: false,
                    error: 'Role name must be 40 characters or fewer.'
                };
            }
            if (normalized.toLowerCase() === 'all' || normalized.toLowerCase() === 'all roles') {
                return {
                    ok: false,
                    error: 'Please enter a specific staff role title.'
                };
            }
            const school = state.schools.find({
                "TenantProvider.useCallback[addStaffRole]": (s)=>s.id === state.activeSchoolId
            }["TenantProvider.useCallback[addStaffRole]"]) ?? state.schools[0];
            const schoolId = school.id;
            const existingRoles = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sortStaffRoleLabels"])([
                ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PROTECTED_SYSTEM_STAFF_ROLES"],
                ...state.staffRolesBySchool[schoolId] ?? __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_STAFF_ROLES"],
                ...state.staffMembers.filter({
                    "TenantProvider.useCallback[addStaffRole].existingRoles": (stf)=>stf.schoolId === schoolId
                }["TenantProvider.useCallback[addStaffRole].existingRoles"]).map({
                    "TenantProvider.useCallback[addStaffRole].existingRoles": (stf)=>stf.roleTitle
                }["TenantProvider.useCallback[addStaffRole].existingRoles"])
            ]);
            const duplicate = existingRoles.find({
                "TenantProvider.useCallback[addStaffRole].duplicate": (role)=>role.toLowerCase() === normalized.toLowerCase()
            }["TenantProvider.useCallback[addStaffRole].duplicate"]);
            if (duplicate) {
                return {
                    ok: false,
                    error: `"${duplicate}" already exists in ${school.name}.`
                };
            }
            setState({
                "TenantProvider.useCallback[addStaffRole]": (prev)=>{
                    const prevRoles = prev.staffRolesBySchool[schoolId] ?? [
                        ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_STAFF_ROLES"]
                    ];
                    if (prevRoles.some({
                        "TenantProvider.useCallback[addStaffRole]": (r)=>r.toLowerCase() === normalized.toLowerCase()
                    }["TenantProvider.useCallback[addStaffRole]"])) {
                        return prev;
                    }
                    return {
                        ...prev,
                        staffRolesBySchool: {
                            ...prev.staffRolesBySchool,
                            [schoolId]: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sortStaffRoleLabels"])([
                                ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PROTECTED_SYSTEM_STAFF_ROLES"],
                                ...prevRoles,
                                normalized
                            ])
                        }
                    };
                }
            }["TenantProvider.useCallback[addStaffRole]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: `Role "${normalized}" added`,
                description: `Saved for ${school.name} and immediately selectable across HR, Staff, and Payroll.`,
                variant: 'success'
            });
            return {
                ok: true,
                roleName: normalized
            };
        }
    }["TenantProvider.useCallback[addStaffRole]"], [
        state.activeRole,
        state.activeSchoolId,
        state.schools,
        state.staffMembers,
        state.staffRolesBySchool
    ]);
    const removeStaffRole = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[removeStaffRole]": (roleName)=>{
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canManageStaffRoles"])(state.activeRole)) {
                return {
                    ok: false,
                    error: 'Only Principals and Admin Staff can manage HR staff roles.'
                };
            }
            const school = state.schools.find({
                "TenantProvider.useCallback[removeStaffRole]": (s)=>s.id === state.activeSchoolId
            }["TenantProvider.useCallback[removeStaffRole]"]) ?? state.schools[0];
            const schoolId = school.id;
            const normalizedTarget = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeStaffRoleName"])(roleName);
            const targetLower = normalizedTarget.toLowerCase();
            const existingList = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sortStaffRoleLabels"])([
                ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PROTECTED_SYSTEM_STAFF_ROLES"],
                ...state.staffRolesBySchool[schoolId] ?? __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_STAFF_ROLES"]
            ]);
            const matched = existingList.find({
                "TenantProvider.useCallback[removeStaffRole].matched": (role)=>role.toLowerCase() === targetLower
            }["TenantProvider.useCallback[removeStaffRole].matched"]);
            if (!matched) {
                return {
                    ok: false,
                    error: 'Role not found in this campus.'
                };
            }
            if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isProtectedStaffRole"])(matched)) {
                return {
                    ok: false,
                    error: `"${matched}" is a protected core role and cannot be removed.`
                };
            }
            if (existingList.length <= 1) {
                return {
                    ok: false,
                    error: 'Each campus must keep at least one active HR role.'
                };
            }
            const assignedCount = state.staffMembers.filter({
                "TenantProvider.useCallback[removeStaffRole]": (stf)=>stf.schoolId === schoolId && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeStaffRoleName"])(stf.roleTitle).toLowerCase() === targetLower
            }["TenantProvider.useCallback[removeStaffRole]"]).length;
            if (assignedCount > 0) {
                return {
                    ok: false,
                    error: `Cannot remove "${matched}" while assigned to ${assignedCount} existing staff member${assignedCount === 1 ? '' : 's'} in ${school.name}.`
                };
            }
            setState({
                "TenantProvider.useCallback[removeStaffRole]": (prev)=>{
                    const prevList = prev.staffRolesBySchool[schoolId] ?? [
                        ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_STAFF_ROLES"]
                    ];
                    const filtered = prevList.filter({
                        "TenantProvider.useCallback[removeStaffRole].filtered": (role)=>role.toLowerCase() !== targetLower
                    }["TenantProvider.useCallback[removeStaffRole].filtered"]);
                    if (filtered.length === 0) return prev;
                    return {
                        ...prev,
                        staffRolesBySchool: {
                            ...prev.staffRolesBySchool,
                            [schoolId]: filtered
                        }
                    };
                }
            }["TenantProvider.useCallback[removeStaffRole]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: `Role "${matched}" removed`,
                description: `Removed unused role from ${school.name}.`,
                variant: 'info'
            });
            return {
                ok: true
            };
        }
    }["TenantProvider.useCallback[removeStaffRole]"], [
        state.activeRole,
        state.activeSchoolId,
        state.schools,
        state.staffMembers,
        state.staffRolesBySchool
    ]);
    const createFeeSlip = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[createFeeSlip]": (input)=>{
            // Strict RBAC guard: Only SUPER_ADMIN & SCHOOL_ADMIN (Principal) can generate fee slips (blocks STAFF_ADMIN, STUDENT_PARENT & TEACHER)
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canViewFinancials"])(state.activeRole)) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: 'Action restricted to Principal / Super Admin',
                    description: 'Only Super Admins and School Principals can generate fee vouchers.',
                    variant: 'warning'
                });
                return null;
            }
            // Strict multi-tenant campus scoping
            if (input.schoolId && input.schoolId !== state.activeSchoolId) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: 'Campus mismatch blocked',
                    description: 'Fee vouchers can only be generated for your active campus.',
                    variant: 'warning'
                });
                return null;
            }
            const targetSchool = state.schools.find({
                "TenantProvider.useCallback[createFeeSlip]": (s)=>s.id === state.activeSchoolId
            }["TenantProvider.useCallback[createFeeSlip]"]) ?? state.schools[0];
            const tuitionFee = Math.max(0, Math.round(Number(input.tuitionFee) || 0));
            const transportFee = Math.max(0, Math.round(Number(input.transportFee) || 0));
            const otherCharges = Math.max(0, Math.round(Number(input.otherCharges) || 0));
            const extraCharges = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeExtraCharges"])(input.extraCharges);
            const rawDiscount = Math.max(0, Math.round(Number(input.discount) || 0));
            const campusLatePolicy = state.lateFeePolicyBySchool[targetSchool.id] ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createDefaultLateFeePolicy"])();
            const billingMonthLabel = input.billingMonth.trim();
            const defaultMonthDates = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$fee$2d$voucher$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getBillingMonthDefaultDates"])(billingMonthLabel, campusLatePolicy.graceDay);
            const resolvedIssueDate = input.issueDate?.trim() || defaultMonthDates.issueDate;
            const resolvedDueDate = input.dueDate?.trim() || defaultMonthDates.dueDate;
            const scheduledLateFee = input.lateFeeAfterDueDate !== undefined ? Math.max(0, Math.round(Number(input.lateFeeAfterDueDate) || 0)) : input.isLateFeeManualOverride && input.lateFeeAmount !== undefined ? Math.max(0, Math.round(Number(input.lateFeeAmount) || 0)) : campusLatePolicy.defaultLateFeeAmount;
            // Do NOT pre-add late fee into the base payable total unless explicitly charged (> 0)
            const chargedLateFee = input.lateFeeAmount !== undefined ? Math.max(0, Math.round(Number(input.lateFeeAmount) || 0)) : 0;
            const baseTotals = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["calculateFeeSlipTotals"])({
                tuitionFee,
                transportFee,
                otherCharges,
                extraCharges,
                lateFeeAmount: chargedLateFee,
                discount: rawDiscount,
                paidAmount: input.paidAmount ?? 0
            });
            const resolved = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["resolveFeeSlipPaymentState"])(baseTotals.netPayable, input.paidAmount ?? 0, input.status);
            const slipNumber = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["suggestNextFeeSlipNumber"])(state.feeSlips);
            const newSlip = {
                id: `slip-${Date.now()}`,
                slipNumber,
                schoolId: targetSchool.id,
                campusName: input.campusName?.trim() || targetSchool.name,
                studentId: input.studentId || undefined,
                studentName: input.studentName.trim(),
                rollNumber: input.rollNumber?.trim() || undefined,
                className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(input.className),
                section: input.section?.trim() || undefined,
                billingMonth: billingMonthLabel,
                issueDate: resolvedIssueDate,
                dueDate: resolvedDueDate,
                tuitionFee,
                transportFee,
                otherCharges,
                extraCharges: extraCharges.length > 0 ? extraCharges : undefined,
                lateFeeAmount: chargedLateFee,
                lateFeeAfterDueDate: scheduledLateFee,
                isLateFeeManualOverride: input.isLateFeeManualOverride ? true : undefined,
                discount: baseTotals.discountAmount,
                paidAmount: resolved.paidAmount,
                status: resolved.status,
                paymentMethod: input.paymentMethod ?? 'Cash',
                remarks: input.remarks?.trim() || undefined
            };
            setState({
                "TenantProvider.useCallback[createFeeSlip]": (prev)=>({
                        ...prev,
                        feeSlips: [
                            newSlip,
                            ...prev.feeSlips
                        ]
                    })
            }["TenantProvider.useCallback[createFeeSlip]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: `Fee voucher ${newSlip.slipNumber} generated`,
                description: `${newSlip.studentName} · ${newSlip.billingMonth} · Net Payable ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatPKR"])(baseTotals.netPayable)} (${newSlip.status}).`,
                variant: 'success'
            });
            return newSlip;
        }
    }["TenantProvider.useCallback[createFeeSlip]"], [
        state.activeRole,
        state.schools,
        state.activeSchoolId,
        state.feeSlips,
        state.lateFeePolicyBySchool
    ]);
    const updateFeeSlipStatus = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[updateFeeSlipStatus]": (slipId, updates)=>{
            // Strict RBAC guard: Only SUPER_ADMIN & SCHOOL_ADMIN (Principal) can modify fee slip payment statuses
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canViewFinancials"])(state.activeRole)) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: 'Action restricted to Principal / Super Admin',
                    description: 'Only Super Admins and School Principals can update fee vouchers.',
                    variant: 'warning'
                });
                return;
            }
            let updatedSlip = null;
            let netPayable = 0;
            setState({
                "TenantProvider.useCallback[updateFeeSlipStatus]": (prev)=>{
                    if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canViewFinancials"])(prev.activeRole)) return prev;
                    const target = prev.feeSlips.find({
                        "TenantProvider.useCallback[updateFeeSlipStatus].target": (s)=>s.id === slipId
                    }["TenantProvider.useCallback[updateFeeSlipStatus].target"]);
                    if (!target || target.schoolId !== prev.activeSchoolId) return prev;
                    const nextExtraCharges = updates.extraCharges !== undefined ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeExtraCharges"])(updates.extraCharges) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeExtraCharges"])(target.extraCharges);
                    const nextLateFee = updates.lateFeeAmount !== undefined ? Math.max(0, Math.round(Number(updates.lateFeeAmount) || 0)) : Math.max(0, Math.round(Number(target.lateFeeAmount) || 0));
                    const nextLateFeeManual = updates.isLateFeeManualOverride !== undefined ? updates.isLateFeeManualOverride : updates.lateFeeAmount !== undefined ? true : target.isLateFeeManualOverride;
                    const totals = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["calculateFeeSlipTotals"])({
                        tuitionFee: target.tuitionFee,
                        transportFee: target.transportFee,
                        otherCharges: target.otherCharges,
                        extraCharges: nextExtraCharges,
                        lateFeeAmount: nextLateFee,
                        discount: target.discount,
                        paidAmount: updates.paidAmount !== undefined ? updates.paidAmount : target.paidAmount
                    });
                    netPayable = totals.netPayable;
                    const resolved = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["resolveFeeSlipPaymentState"])(totals.netPayable, updates.paidAmount !== undefined ? updates.paidAmount : target.paidAmount, updates.status);
                    const nextLateFeeAfterDue = updates.lateFeeAfterDueDate !== undefined ? Math.max(0, Math.round(Number(updates.lateFeeAfterDueDate) || 0)) : target.lateFeeAfterDueDate;
                    const nextSlip = {
                        ...target,
                        extraCharges: nextExtraCharges.length > 0 ? nextExtraCharges : undefined,
                        lateFeeAmount: nextLateFee,
                        lateFeeAfterDueDate: nextLateFeeAfterDue,
                        isLateFeeManualOverride: nextLateFeeManual ? true : undefined,
                        discount: totals.discountAmount,
                        status: resolved.status,
                        paidAmount: resolved.paidAmount,
                        paymentMethod: updates.paymentMethod ?? target.paymentMethod,
                        remarks: updates.remarks !== undefined ? updates.remarks.trim() || undefined : target.remarks
                    };
                    updatedSlip = nextSlip;
                    return {
                        ...prev,
                        feeSlips: prev.feeSlips.map({
                            "TenantProvider.useCallback[updateFeeSlipStatus]": (s)=>s.id === slipId ? nextSlip : s
                        }["TenantProvider.useCallback[updateFeeSlipStatus]"])
                    };
                }
            }["TenantProvider.useCallback[updateFeeSlipStatus]"]);
            if (updatedSlip) {
                const slip = updatedSlip;
                const balance = Math.max(0, netPayable - slip.paidAmount);
                const methodLabel = slip.paymentMethod ?? 'Cash';
                setToast({
                    id: `toast-${Date.now()}`,
                    title: `Updated ${slip.slipNumber} to ${slip.status}`,
                    description: slip.status === 'PAID' ? `${slip.studentName} settled ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatPKR"])(slip.paidAmount)} in full via ${methodLabel}.` : slip.status === 'PARTIAL' ? `Paid ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatPKR"])(slip.paidAmount)} via ${methodLabel} · Remaining balance ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatPKR"])(balance)}.` : `${slip.studentName} marked Unpaid (${methodLabel}) · Balance due ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatPKR"])(netPayable)}.`,
                    variant: slip.status === 'PAID' ? 'success' : 'info'
                });
            }
        }
    }["TenantProvider.useCallback[updateFeeSlipStatus]"], [
        state.activeRole
    ]);
    const updateFeeSlipExtraCharges = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[updateFeeSlipExtraCharges]": (slipId, extraCharges)=>{
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canViewFinancials"])(state.activeRole)) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: 'Action restricted to Principal / Super Admin',
                    description: 'Only Super Admins and School Principals can edit fee voucher charges.',
                    variant: 'warning'
                });
                return;
            }
            const cleaned = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeExtraCharges"])(extraCharges);
            let updatedSlip = null;
            let nextNet = 0;
            setState({
                "TenantProvider.useCallback[updateFeeSlipExtraCharges]": (prev)=>{
                    if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canViewFinancials"])(prev.activeRole)) return prev;
                    const target = prev.feeSlips.find({
                        "TenantProvider.useCallback[updateFeeSlipExtraCharges].target": (s)=>s.id === slipId
                    }["TenantProvider.useCallback[updateFeeSlipExtraCharges].target"]);
                    if (!target || target.schoolId !== prev.activeSchoolId) return prev;
                    const totals = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["calculateFeeSlipTotals"])({
                        tuitionFee: target.tuitionFee,
                        transportFee: target.transportFee,
                        otherCharges: target.otherCharges,
                        extraCharges: cleaned,
                        lateFeeAmount: target.lateFeeAmount,
                        discount: target.discount,
                        paidAmount: target.paidAmount
                    });
                    nextNet = totals.netPayable;
                    const resolved = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["resolveFeeSlipPaymentState"])(totals.netPayable, target.paidAmount, target.status === 'PAID' && target.paidAmount < totals.netPayable ? 'PARTIAL' : undefined);
                    const nextSlip = {
                        ...target,
                        extraCharges: cleaned.length > 0 ? cleaned : undefined,
                        discount: totals.discountAmount,
                        paidAmount: resolved.paidAmount,
                        status: resolved.status
                    };
                    updatedSlip = nextSlip;
                    return {
                        ...prev,
                        feeSlips: prev.feeSlips.map({
                            "TenantProvider.useCallback[updateFeeSlipExtraCharges]": (s)=>s.id === slipId ? nextSlip : s
                        }["TenantProvider.useCallback[updateFeeSlipExtraCharges]"])
                    };
                }
            }["TenantProvider.useCallback[updateFeeSlipExtraCharges]"]);
            if (updatedSlip) {
                const slip = updatedSlip;
                setToast({
                    id: `toast-${Date.now()}`,
                    title: `Updated charges on ${slip.slipNumber}`,
                    description: `${slip.studentName} · New Net Payable ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatPKR"])(nextNet)} (${slip.status}).`,
                    variant: 'success'
                });
            }
        }
    }["TenantProvider.useCallback[updateFeeSlipExtraCharges]"], [
        state.activeRole
    ]);
    const updateFeeSlipLateFee = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[updateFeeSlipLateFee]": (slipId, lateFeeAmount, isManualOverride = true)=>{
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canViewFinancials"])(state.activeRole)) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: 'Action restricted to Principal / Super Admin',
                    description: 'Only Super Admins and School Principals can edit voucher late fees.',
                    variant: 'warning'
                });
                return;
            }
            const safeAmount = Math.max(0, Math.round(Number(lateFeeAmount) || 0));
            let updatedSlip = null;
            let nextNet = 0;
            setState({
                "TenantProvider.useCallback[updateFeeSlipLateFee]": (prev)=>{
                    if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canViewFinancials"])(prev.activeRole)) return prev;
                    const target = prev.feeSlips.find({
                        "TenantProvider.useCallback[updateFeeSlipLateFee].target": (s)=>s.id === slipId
                    }["TenantProvider.useCallback[updateFeeSlipLateFee].target"]);
                    if (!target || target.schoolId !== prev.activeSchoolId) return prev;
                    const totals = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["calculateFeeSlipTotals"])({
                        tuitionFee: target.tuitionFee,
                        transportFee: target.transportFee,
                        otherCharges: target.otherCharges,
                        extraCharges: target.extraCharges,
                        lateFeeAmount: safeAmount,
                        discount: target.discount,
                        paidAmount: target.paidAmount
                    });
                    nextNet = totals.netPayable;
                    const resolved = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["resolveFeeSlipPaymentState"])(totals.netPayable, target.paidAmount, target.status === 'PAID' && target.paidAmount < totals.netPayable ? 'PARTIAL' : undefined);
                    const nextSlip = {
                        ...target,
                        lateFeeAmount: safeAmount,
                        isLateFeeManualOverride: isManualOverride ? true : undefined,
                        discount: totals.discountAmount,
                        paidAmount: resolved.paidAmount,
                        status: resolved.status
                    };
                    updatedSlip = nextSlip;
                    return {
                        ...prev,
                        feeSlips: prev.feeSlips.map({
                            "TenantProvider.useCallback[updateFeeSlipLateFee]": (s)=>s.id === slipId ? nextSlip : s
                        }["TenantProvider.useCallback[updateFeeSlipLateFee]"])
                    };
                }
            }["TenantProvider.useCallback[updateFeeSlipLateFee]"]);
            if (updatedSlip) {
                const slip = updatedSlip;
                setToast({
                    id: `toast-${Date.now()}`,
                    title: safeAmount === 0 ? `Late fee waived on ${slip.slipNumber}` : `Late fee updated on ${slip.slipNumber}`,
                    description: `${slip.studentName} · Late Fee: ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatPKR"])(safeAmount)} · Net Payable ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatPKR"])(nextNet)}.`,
                    variant: 'success'
                });
            }
        }
    }["TenantProvider.useCallback[updateFeeSlipLateFee]"], [
        state.activeRole
    ]);
    const bulkCreateFeeVouchers = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[bulkCreateFeeVouchers]": (input)=>{
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canViewFinancials"])(state.activeRole)) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: 'Action restricted to Principal / Super Admin',
                    description: 'Only Super Admins and School Principals can bulk generate fee vouchers.',
                    variant: 'warning'
                });
                return {
                    ok: false,
                    error: 'Permission denied.',
                    createdCount: 0,
                    skippedCount: 0,
                    vouchers: []
                };
            }
            const targetSchool = state.schools.find({
                "TenantProvider.useCallback[bulkCreateFeeVouchers]": (s)=>s.id === state.activeSchoolId
            }["TenantProvider.useCallback[bulkCreateFeeVouchers]"]) ?? state.schools[0];
            const canonicalClass = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(input.className);
            const sectionKey = input.section.trim().toLowerCase();
            const parsedMonth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$fee$2d$voucher$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["parseBillingMonthParts"])(input.billingMonth);
            const billingMonth = parsedMonth?.canonicalLabel ?? input.billingMonth.trim();
            if (!billingMonth) {
                return {
                    ok: false,
                    error: 'Please select a billing month and year.',
                    createdCount: 0,
                    skippedCount: 0,
                    totalActiveStudents: 0,
                    existingUnpaidCount: 0,
                    paidThisMonthCount: 0,
                    skippedPaidCount: 0,
                    vouchers: []
                };
            }
            const includePaidForMonth = input.includePaidForMonth === true;
            const preview = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$fee$2d$voucher$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildBulkClassVoucherPreview"])({
                schoolId: targetSchool.id,
                className: canonicalClass,
                section: input.section,
                billingMonth,
                students: state.students,
                feeSlips: state.feeSlips,
                extraCharges: input.extraCharges,
                lateFeeAmount: input.lateFeeAmount,
                includePaidForMonth
            });
            if (preview.totalActiveStudents === 0) {
                return {
                    ok: false,
                    error: `No active enrolled students found in ${canonicalClass}${sectionKey === 'all' ? ' (all sections)' : ` · ${input.section}`}.`,
                    createdCount: 0,
                    skippedCount: 0,
                    totalActiveStudents: 0,
                    existingUnpaidCount: 0,
                    paidThisMonthCount: 0,
                    skippedPaidCount: 0,
                    vouchers: []
                };
            }
            const cleanedExtras = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeExtraCharges"])(input.extraCharges);
            const slipYear = parsedMonth?.year ?? new Date().getFullYear();
            let nextSeq = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getMaxFeeSlipSequence"])(state.feeSlips) + 1;
            const createdVouchers = [];
            const nowStamp = Date.now();
            const campusPolicy = state.lateFeePolicyBySchool[targetSchool.id] ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createDefaultLateFeePolicy"])();
            const defaultMonthDates = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$fee$2d$voucher$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getBillingMonthDefaultDates"])(billingMonth, campusPolicy.graceDay);
            const resolvedIssueDate = input.issueDate?.trim() || defaultMonthDates.issueDate;
            const resolvedDueDate = input.dueDate?.trim() || defaultMonthDates.dueDate;
            // Dynamic scheduled late fee shown under "After Due Date" — NEVER pre-added into base payable total!
            const scheduledLateFee = input.lateFeeAfterDueDate !== undefined ? Math.max(0, Math.round(Number(input.lateFeeAfterDueDate) || 0)) : input.isLateFeeManualOverride && input.lateFeeAmount !== undefined ? Math.max(0, Math.round(Number(input.lateFeeAmount) || 0)) : campusPolicy.defaultLateFeeAmount;
            const shouldSyncScheduledLateFee = input.lateFeeAfterDueDate !== undefined || Boolean(input.isLateFeeManualOverride);
            // Strictly idempotent: create fresh UNPAID vouchers ONLY for active students with NO voucher in this exact month/year
            for(let i = 0; i < preview.newToPrepareStudents.length; i += 1){
                const stu = preview.newToPrepareStudents[i];
                const tuitionFee = stu.monthlyFee > 0 ? Math.round(stu.monthlyFee) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getDefaultStudentMonthlyFee"])(stu.className);
                const slipNumber = `SLIP-${slipYear}-${nextSeq}`;
                nextSeq += 1;
                const newSlip = {
                    id: `slip-${nowStamp}-${i}`,
                    slipNumber,
                    schoolId: targetSchool.id,
                    campusName: targetSchool.name,
                    studentId: stu.id,
                    studentName: stu.name,
                    rollNumber: stu.admissionNo || undefined,
                    className: canonicalClass,
                    section: stu.section || 'Section A',
                    billingMonth,
                    issueDate: resolvedIssueDate,
                    dueDate: resolvedDueDate,
                    tuitionFee,
                    transportFee: 0,
                    otherCharges: 0,
                    extraCharges: cleanedExtras.length > 0 ? cleanedExtras.map({
                        "TenantProvider.useCallback[bulkCreateFeeVouchers]": (c, idx)=>({
                                ...c,
                                id: `chg-${nowStamp}-${i}-${idx}`
                            })
                    }["TenantProvider.useCallback[bulkCreateFeeVouchers]"]) : undefined,
                    lateFeeAmount: 0,
                    lateFeeAfterDueDate: scheduledLateFee,
                    isLateFeeManualOverride: input.isLateFeeManualOverride ? true : undefined,
                    discount: 0,
                    paidAmount: 0,
                    status: 'UNPAID',
                    paymentMethod: input.paymentMethod ?? 'Bank Transfer',
                    remarks: input.remarks?.trim() || undefined
                };
                createdVouchers.push(newSlip);
            }
            // Sync exact selected Issue Date, Due Date, (if customized) Late Fee schedule, AND merged month-specific
            // extraCharges onto existing UNPAID/PARTIAL vouchers for this exact billing month so printed/PDF sheets
            // always include newly checked heads (e.g., Exam Fee, Picnic Fee, custom charges) without double-counting.
            // PAID vouchers and other months are never altered.
            const syncedExistingMap = new Map();
            const syncedExistingForBatch = preview.toPrintExistingVouchers.map({
                "TenantProvider.useCallback[bulkCreateFeeVouchers].syncedExistingForBatch": (existing)=>{
                    if (existing.status === 'PAID') return existing;
                    const needsDateSync = existing.issueDate !== resolvedIssueDate || existing.dueDate !== resolvedDueDate;
                    const needsLateFeeSync = shouldSyncScheduledLateFee && (existing.lateFeeAfterDueDate !== scheduledLateFee || Boolean(existing.isLateFeeManualOverride) !== Boolean(input.isLateFeeManualOverride));
                    const { merged: mergedExtras, changed: extrasChanged } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$fee$2d$voucher$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mergeVoucherExtraCharges"])(existing.extraCharges, cleanedExtras, `chg-${nowStamp}-${existing.id}`);
                    if (!needsDateSync && !needsLateFeeSync && !extrasChanged) return existing;
                    const nextExtras = mergedExtras.length > 0 ? mergedExtras : undefined;
                    const nextTotals = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["calculateFeeSlipTotals"])({
                        ...existing,
                        extraCharges: nextExtras
                    });
                    const resolvedPayment = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["resolveFeeSlipPaymentState"])(nextTotals.netPayable, existing.paidAmount, existing.status === 'PARTIAL' ? 'PARTIAL' : undefined);
                    const updated = {
                        ...existing,
                        issueDate: resolvedIssueDate,
                        dueDate: resolvedDueDate,
                        extraCharges: nextExtras,
                        discount: nextTotals.discountAmount,
                        paidAmount: resolvedPayment.paidAmount,
                        status: resolvedPayment.status,
                        ...shouldSyncScheduledLateFee ? {
                            lateFeeAfterDueDate: scheduledLateFee,
                            isLateFeeManualOverride: input.isLateFeeManualOverride ? true : undefined
                        } : {}
                    };
                    syncedExistingMap.set(updated.id, updated);
                    return updated;
                }
            }["TenantProvider.useCallback[bulkCreateFeeVouchers].syncedExistingForBatch"]);
            if (createdVouchers.length > 0 || syncedExistingMap.size > 0) {
                setState({
                    "TenantProvider.useCallback[bulkCreateFeeVouchers]": (prev)=>({
                            ...prev,
                            feeSlips: [
                                ...createdVouchers,
                                ...prev.feeSlips.map({
                                    "TenantProvider.useCallback[bulkCreateFeeVouchers]": (s)=>syncedExistingMap.get(s.id) ?? s
                                }["TenantProvider.useCallback[bulkCreateFeeVouchers]"])
                            ]
                        })
                }["TenantProvider.useCallback[bulkCreateFeeVouchers]"]);
            }
            // Final print queue contains strictly THIS month/year:
            // Existing unpaid/partial (date-synced) + newly prepared unpaid (+ paid ONLY if toggle is explicitly enabled)
            const batchVouchers = [
                ...syncedExistingForBatch,
                ...createdVouchers
            ].sort({
                "TenantProvider.useCallback[bulkCreateFeeVouchers].batchVouchers": (a, b)=>a.studentName.localeCompare(b.studentName)
            }["TenantProvider.useCallback[bulkCreateFeeVouchers].batchVouchers"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: createdVouchers.length > 0 ? `Prepared ${createdVouchers.length} new voucher${createdVouchers.length === 1 ? '' : 's'} for ${billingMonth}` : batchVouchers.length > 0 ? `Ready to print ${batchVouchers.length} voucher${batchVouchers.length === 1 ? '' : 's'} for ${billingMonth}` : `All students already paid for ${billingMonth}`,
                description: `${canonicalClass}${sectionKey === 'all' ? ' · All Sections' : ` · ${input.section}`} · ${batchVouchers.length} to print${preview.skippedPaidCount > 0 ? ` | ${preview.skippedPaidCount} already paid this month (skipped)` : ''}.`,
                variant: batchVouchers.length > 0 ? 'success' : 'info'
            });
            return {
                ok: true,
                createdCount: createdVouchers.length,
                skippedCount: preview.existingUnpaidCount + preview.skippedPaidCount,
                totalActiveStudents: preview.totalActiveStudents,
                existingUnpaidCount: preview.existingUnpaidCount,
                paidThisMonthCount: preview.paidThisMonthCount,
                skippedPaidCount: preview.skippedPaidCount,
                vouchers: batchVouchers
            };
        }
    }["TenantProvider.useCallback[bulkCreateFeeVouchers]"], [
        state.activeRole,
        state.schools,
        state.activeSchoolId,
        state.students,
        state.feeSlips,
        state.lateFeePolicyBySchool
    ]);
    const updateBankAccountSettings = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[updateBankAccountSettings]": (settings)=>{
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canViewFinancials"])(state.activeRole)) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: 'Action restricted to Principal / Super Admin',
                    description: 'Only Super Admins and School Principals can update bank IBAN settings.',
                    variant: 'warning'
                });
                return false;
            }
            const targetSchool = state.schools.find({
                "TenantProvider.useCallback[updateBankAccountSettings]": (s)=>s.id === state.activeSchoolId
            }["TenantProvider.useCallback[updateBankAccountSettings]"]) ?? state.schools[0];
            const normalized = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeBankAccountSettings"])(settings, targetSchool.name);
            setState({
                "TenantProvider.useCallback[updateBankAccountSettings]": (prev)=>({
                        ...prev,
                        bankAccountsBySchool: {
                            ...prev.bankAccountsBySchool,
                            [targetSchool.id]: normalized
                        }
                    })
            }["TenantProvider.useCallback[updateBankAccountSettings]"]);
            const modeLabel = normalized.activeMode === 'BOTH' ? 'Primary + Backup IBANs' : normalized.activeMode === 'SECONDARY' ? `Backup (${normalized.secondary.bankName || 'Secondary'})` : `Primary (${normalized.primary.bankName || 'Primary'})`;
            setToast({
                id: `toast-${Date.now()}`,
                title: 'Bank & IBAN settings saved',
                description: `Active voucher payout mode: ${modeLabel} for ${targetSchool.name}.`,
                variant: 'success'
            });
            return true;
        }
    }["TenantProvider.useCallback[updateBankAccountSettings]"], [
        state.activeRole,
        state.schools,
        state.activeSchoolId
    ]);
    const setActiveBankIbanMode = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[setActiveBankIbanMode]": (mode)=>{
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canViewFinancials"])(state.activeRole)) return false;
            const targetSchool = state.schools.find({
                "TenantProvider.useCallback[setActiveBankIbanMode]": (s)=>s.id === state.activeSchoolId
            }["TenantProvider.useCallback[setActiveBankIbanMode]"]) ?? state.schools[0];
            const current = state.bankAccountsBySchool[targetSchool.id] ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createDefaultBankAccountSettings"])(targetSchool.name);
            const next = {
                ...current,
                activeMode: mode
            };
            setState({
                "TenantProvider.useCallback[setActiveBankIbanMode]": (prev)=>({
                        ...prev,
                        bankAccountsBySchool: {
                            ...prev.bankAccountsBySchool,
                            [targetSchool.id]: next
                        }
                    })
            }["TenantProvider.useCallback[setActiveBankIbanMode]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: mode === 'PRIMARY' ? 'Switched to Primary IBAN' : mode === 'SECONDARY' ? 'Switched to Secondary / Backup IBAN' : 'Showing Both Primary & Backup IBANs',
                description: `All 3-copy fee vouchers for ${targetSchool.name} now reflect this change immediately.`,
                variant: 'info'
            });
            return true;
        }
    }["TenantProvider.useCallback[setActiveBankIbanMode]"], [
        state.activeRole,
        state.schools,
        state.activeSchoolId,
        state.bankAccountsBySchool
    ]);
    const updateLateFeePolicy = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[updateLateFeePolicy]": (policy)=>{
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canViewFinancials"])(state.activeRole)) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: 'Action restricted to Principal / Super Admin',
                    description: 'Only Super Admins and School Principals can update the late fee policy.',
                    variant: 'warning'
                });
                return false;
            }
            const targetSchool = state.schools.find({
                "TenantProvider.useCallback[updateLateFeePolicy]": (s)=>s.id === state.activeSchoolId
            }["TenantProvider.useCallback[updateLateFeePolicy]"]) ?? state.schools[0];
            const normalized = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeLateFeePolicy"])(policy);
            setState({
                "TenantProvider.useCallback[updateLateFeePolicy]": (prev)=>({
                        ...prev,
                        lateFeePolicyBySchool: {
                            ...prev.lateFeePolicyBySchool,
                            [targetSchool.id]: normalized
                        }
                    })
            }["TenantProvider.useCallback[updateLateFeePolicy]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: 'Late fee policy saved',
                description: `Grace: 1st–${normalized.graceDay}th · After day ${normalized.graceDay}: ${normalized.autoApplyAfterGrace ? `Auto-apply ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatPKR"])(normalized.defaultLateFeeAmount)}` : 'Auto-apply disabled'}.`,
                variant: 'success'
            });
            return true;
        }
    }["TenantProvider.useCallback[updateLateFeePolicy]"], [
        state.activeRole,
        state.schools,
        state.activeSchoolId
    ]);
    const upsertDriverPayslip = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[upsertDriverPayslip]": (input)=>{
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canViewFinancials"])(state.activeRole)) {
                return {
                    ok: false,
                    error: 'Driver payslips are restricted strictly to Principal & Super Admin.'
                };
            }
            const targetDriver = state.drivers.find({
                "TenantProvider.useCallback[upsertDriverPayslip].targetDriver": (d)=>d.id === input.driverId && d.schoolId === state.activeSchoolId
            }["TenantProvider.useCallback[upsertDriverPayslip].targetDriver"]);
            if (!targetDriver) {
                return {
                    ok: false,
                    error: 'Driver record was not found in this campus.'
                };
            }
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isEligibleForDriverPayslip"])(targetDriver)) {
                return {
                    ok: false,
                    error: 'Outsourced (Parent-Managed) drivers have zero school salary and do not receive payslips.'
                };
            }
            const payMonth = (input.payMonth || __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_PAYROLL_MONTH"]).trim();
            const monthKey = payMonth.toLowerCase().replace(/\s+/g, '-');
            const existing = state.driverPayslips.find({
                "TenantProvider.useCallback[upsertDriverPayslip].existing": (p)=>p.schoolId === state.activeSchoolId && p.driverId === targetDriver.id && p.payMonth.toLowerCase() === payMonth.toLowerCase()
            }["TenantProvider.useCallback[upsertDriverPayslip].existing"]);
            const baseSalary = Math.max(0, Math.round(Number(targetDriver.monthlySalary) || 0));
            const medicalAllowance = input.medicalAllowance !== undefined ? Math.max(0, Math.round(Number(input.medicalAllowance) || 0)) : existing?.medicalAllowance ?? 0;
            const bonus = input.bonus !== undefined ? Math.max(0, Math.round(Number(input.bonus) || 0)) : existing?.bonus ?? 0;
            const pfDeduction = input.pfDeduction !== undefined ? Math.max(0, Math.round(Number(input.pfDeduction) || 0)) : existing?.pfDeduction ?? 0;
            const deductions = input.deductions !== undefined ? Math.max(0, Math.round(Number(input.deductions) || 0)) : existing?.deductions ?? 0;
            const canonicalMonthKey = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$payroll$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["payMonthToKey"])(payMonth);
            const overrideKey = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$payroll$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildLeaveDeductionKey"])(state.activeSchoolId, canonicalMonthKey, targetDriver.id);
            const appliedLeaveDeduction = input.unpaidLeaveDeduction !== undefined ? Math.max(0, Math.round(Number(input.unpaidLeaveDeduction) || 0)) : state.leaveDeductionOverrides[overrideKey] ?? 0;
            // Compute suggested reference amount separately; apply ONLY the explicit override (default 0)
            const leaveCalc = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$payroll$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["calculateEmployeeUnpaidLeaveDeduction"])({
                employeeId: targetDriver.id,
                employeeName: targetDriver.driverName,
                schoolId: state.activeSchoolId,
                baseSalary,
                medicalAllowance,
                bonus,
                pfDeduction,
                otherDeductions: deductions,
                appliedLeaveDeduction,
                leaveRequests: state.leaveRequests,
                payMonth
            });
            const status = input.status ?? existing?.status ?? 'PENDING';
            const nowIso = new Date().toISOString();
            const nextRecord = {
                id: existing?.id ?? `dpay-${state.activeSchoolId}-${targetDriver.id}-${monthKey}`,
                schoolId: state.activeSchoolId,
                driverId: targetDriver.id,
                payMonth,
                baseSalary,
                medicalAllowance,
                bonus,
                pfDeduction,
                deductions,
                unpaidLeaveDays: leaveCalc.unpaidLeaveDays,
                unpaidLeaveDeduction: appliedLeaveDeduction,
                unpaidLeaveNote: leaveCalc.unpaidLeaveNote || undefined,
                perDayRate: leaveCalc.perDayRate,
                daysInMonth: leaveCalc.daysInMonth,
                netSalary: leaveCalc.netPayableSalary,
                status,
                paidAt: status === 'PAID' ? existing?.status === 'PAID' && existing.paidAt ? existing.paidAt : (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getTodayIsoDate"])() : undefined,
                remarks: input.remarks !== undefined ? input.remarks.trim() || undefined : existing?.remarks,
                updatedAt: nowIso
            };
            setState({
                "TenantProvider.useCallback[upsertDriverPayslip]": (prev)=>{
                    if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canViewFinancials"])(prev.activeRole)) return prev;
                    const found = prev.driverPayslips.some({
                        "TenantProvider.useCallback[upsertDriverPayslip].found": (p)=>p.id === nextRecord.id
                    }["TenantProvider.useCallback[upsertDriverPayslip].found"]);
                    const nextOverrides = input.unpaidLeaveDeduction !== undefined ? {
                        ...prev.leaveDeductionOverrides,
                        [overrideKey]: appliedLeaveDeduction
                    } : prev.leaveDeductionOverrides;
                    return {
                        ...prev,
                        leaveDeductionOverrides: nextOverrides,
                        driverPayslips: found ? prev.driverPayslips.map({
                            "TenantProvider.useCallback[upsertDriverPayslip]": (p)=>p.id === nextRecord.id ? nextRecord : p
                        }["TenantProvider.useCallback[upsertDriverPayslip]"]) : [
                            nextRecord,
                            ...prev.driverPayslips
                        ]
                    };
                }
            }["TenantProvider.useCallback[upsertDriverPayslip]"]);
            if (!input.silentToast) {
                const unpaidSuffix = appliedLeaveDeduction > 0 ? ` (incl. -${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatPKR"])(appliedLeaveDeduction)} leave deduction)` : '';
                setToast({
                    id: `toast-${Date.now()}`,
                    title: status === 'PAID' ? `Driver payslip marked Paid (${targetDriver.driverName})` : `Saved driver payslip (${targetDriver.driverName})`,
                    description: `${payMonth} · ${targetDriver.vehicleNumber} · Net Payable ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatPKR"])(leaveCalc.netPayableSalary)}${unpaidSuffix}.`,
                    variant: 'success'
                });
            }
            return {
                ok: true,
                record: nextRecord
            };
        }
    }["TenantProvider.useCallback[upsertDriverPayslip]"], [
        state.activeRole,
        state.activeSchoolId,
        state.drivers,
        state.driverPayslips,
        state.leaveRequests,
        state.leaveDeductionOverrides
    ]);
    const upsertStaffPayslip = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[upsertStaffPayslip]": (input)=>{
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canViewFinancials"])(state.activeRole)) {
                return {
                    ok: false,
                    error: 'Payroll records are restricted strictly to Principal & Super Admin.'
                };
            }
            const targetStaff = state.staffMembers.find({
                "TenantProvider.useCallback[upsertStaffPayslip].targetStaff": (s)=>s.id === input.staffId && s.schoolId === state.activeSchoolId
            }["TenantProvider.useCallback[upsertStaffPayslip].targetStaff"]);
            if (!targetStaff) {
                return {
                    ok: false,
                    error: 'Employee record was not found in this campus.'
                };
            }
            const payMonth = (input.payMonth || __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_PAYROLL_MONTH"]).trim();
            const monthKey = payMonth.toLowerCase().replace(/\s+/g, '-');
            const existing = state.staffPayslips.find({
                "TenantProvider.useCallback[upsertStaffPayslip].existing": (p)=>p.schoolId === state.activeSchoolId && p.staffId === targetStaff.id && p.payMonth.toLowerCase() === payMonth.toLowerCase()
            }["TenantProvider.useCallback[upsertStaffPayslip].existing"]);
            const baseSalary = Math.max(0, Math.round(Number(targetStaff.monthlySalary) || 0));
            const medicalAllowance = input.medicalAllowance !== undefined ? Math.max(0, Math.round(Number(input.medicalAllowance) || 0)) : existing?.medicalAllowance ?? 0;
            const bonus = input.bonus !== undefined ? Math.max(0, Math.round(Number(input.bonus) || 0)) : existing?.bonus ?? 0;
            const pfDeduction = input.pfDeduction !== undefined ? Math.max(0, Math.round(Number(input.pfDeduction) || 0)) : existing?.pfDeduction ?? 0;
            const deductions = input.deductions !== undefined ? Math.max(0, Math.round(Number(input.deductions) || 0)) : existing?.deductions ?? 0;
            const canonicalMonthKey = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$payroll$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["payMonthToKey"])(payMonth);
            const overrideKey = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$payroll$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildLeaveDeductionKey"])(state.activeSchoolId, canonicalMonthKey, targetStaff.id);
            const appliedLeaveDeduction = input.unpaidLeaveDeduction !== undefined ? Math.max(0, Math.round(Number(input.unpaidLeaveDeduction) || 0)) : state.leaveDeductionOverrides[overrideKey] ?? 0;
            // Compute suggested reference amount separately; apply ONLY the explicit override (default 0)
            const leaveCalc = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$payroll$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["calculateEmployeeUnpaidLeaveDeduction"])({
                employeeId: targetStaff.id,
                employeeName: targetStaff.name,
                schoolId: state.activeSchoolId,
                baseSalary,
                medicalAllowance,
                bonus,
                pfDeduction,
                otherDeductions: deductions,
                appliedLeaveDeduction,
                leaveRequests: state.leaveRequests,
                payMonth
            });
            const status = input.status ?? existing?.status ?? 'PENDING';
            const nowIso = new Date().toISOString();
            const nextRecord = {
                id: existing?.id ?? `spay-${state.activeSchoolId}-${targetStaff.id}-${monthKey}`,
                schoolId: state.activeSchoolId,
                staffId: targetStaff.id,
                payMonth,
                baseSalary,
                medicalAllowance,
                bonus,
                pfDeduction,
                deductions,
                unpaidLeaveDays: leaveCalc.unpaidLeaveDays,
                unpaidLeaveDeduction: appliedLeaveDeduction,
                unpaidLeaveNote: leaveCalc.unpaidLeaveNote || undefined,
                perDayRate: leaveCalc.perDayRate,
                daysInMonth: leaveCalc.daysInMonth,
                netSalary: leaveCalc.netPayableSalary,
                status,
                paidAt: status === 'PAID' ? existing?.status === 'PAID' && existing.paidAt ? existing.paidAt : (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getTodayIsoDate"])() : undefined,
                remarks: input.remarks !== undefined ? input.remarks.trim() || undefined : existing?.remarks,
                updatedAt: nowIso
            };
            setState({
                "TenantProvider.useCallback[upsertStaffPayslip]": (prev)=>{
                    if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canViewFinancials"])(prev.activeRole)) return prev;
                    const found = prev.staffPayslips.some({
                        "TenantProvider.useCallback[upsertStaffPayslip].found": (p)=>p.id === nextRecord.id
                    }["TenantProvider.useCallback[upsertStaffPayslip].found"]);
                    const nextOverrides = input.unpaidLeaveDeduction !== undefined ? {
                        ...prev.leaveDeductionOverrides,
                        [overrideKey]: appliedLeaveDeduction
                    } : prev.leaveDeductionOverrides;
                    return {
                        ...prev,
                        leaveDeductionOverrides: nextOverrides,
                        staffPayslips: found ? prev.staffPayslips.map({
                            "TenantProvider.useCallback[upsertStaffPayslip]": (p)=>p.id === nextRecord.id ? nextRecord : p
                        }["TenantProvider.useCallback[upsertStaffPayslip]"]) : [
                            nextRecord,
                            ...prev.staffPayslips
                        ]
                    };
                }
            }["TenantProvider.useCallback[upsertStaffPayslip]"]);
            if (!input.silentToast) {
                const unpaidSuffix = appliedLeaveDeduction > 0 ? ` (incl. -${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatPKR"])(appliedLeaveDeduction)} leave deduction)` : '';
                setToast({
                    id: `toast-${Date.now()}`,
                    title: status === 'PAID' ? `Payroll marked Paid (${targetStaff.name})` : `Saved payroll adjustments (${targetStaff.name})`,
                    description: `${payMonth} · ${targetStaff.roleTitle} · Net Payable ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatPKR"])(leaveCalc.netPayableSalary)}${unpaidSuffix}.`,
                    variant: 'success'
                });
            }
            return {
                ok: true,
                record: nextRecord
            };
        }
    }["TenantProvider.useCallback[upsertStaffPayslip]"], [
        state.activeRole,
        state.activeSchoolId,
        state.staffMembers,
        state.staffPayslips,
        state.leaveRequests,
        state.leaveDeductionOverrides
    ]);
    const getEmployeeLeaveDeduction = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[getEmployeeLeaveDeduction]": (staffId, monthKey)=>{
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canViewFinancials"])(state.activeRole)) return 0;
            const key = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$payroll$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildLeaveDeductionKey"])(state.activeSchoolId, monthKey, staffId);
            const val = state.leaveDeductionOverrides[key];
            return typeof val === 'number' && Number.isFinite(val) && val >= 0 ? Math.round(val) : 0;
        }
    }["TenantProvider.useCallback[getEmployeeLeaveDeduction]"], [
        state.activeRole,
        state.activeSchoolId,
        state.leaveDeductionOverrides
    ]);
    const setEmployeeLeaveDeduction = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[setEmployeeLeaveDeduction]": (input)=>{
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canViewFinancials"])(state.activeRole)) {
                return {
                    ok: false,
                    error: 'Leave deductions can only be updated by Principal or Super Admin.'
                };
            }
            const safeAmount = Math.max(0, Math.round(Number(input.amount) || 0));
            const key = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$payroll$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildLeaveDeductionKey"])(state.activeSchoolId, input.monthKey, input.staffId);
            const nowIso = new Date().toISOString();
            setState({
                "TenantProvider.useCallback[setEmployeeLeaveDeduction]": (prev)=>{
                    if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canViewFinancials"])(prev.activeRole)) return prev;
                    return {
                        ...prev,
                        leaveDeductionOverrides: {
                            ...prev.leaveDeductionOverrides,
                            [key]: safeAmount
                        },
                        staffPayslips: prev.staffPayslips.map({
                            "TenantProvider.useCallback[setEmployeeLeaveDeduction]": (p)=>p.schoolId === prev.activeSchoolId && p.staffId === input.staffId && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$payroll$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["payMonthToKey"])(p.payMonth) === input.monthKey ? {
                                    ...p,
                                    unpaidLeaveDeduction: safeAmount,
                                    netSalary: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["computePayslipNetPayable"])(p.baseSalary, p.bonus, p.deductions, safeAmount, p.medicalAllowance ?? 0, p.pfDeduction ?? 0),
                                    updatedAt: nowIso
                                } : p
                        }["TenantProvider.useCallback[setEmployeeLeaveDeduction]"]),
                        driverPayslips: prev.driverPayslips.map({
                            "TenantProvider.useCallback[setEmployeeLeaveDeduction]": (p)=>p.schoolId === prev.activeSchoolId && p.driverId === input.staffId && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$payroll$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["payMonthToKey"])(p.payMonth) === input.monthKey ? {
                                    ...p,
                                    unpaidLeaveDeduction: safeAmount,
                                    netSalary: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["computePayslipNetPayable"])(p.baseSalary, p.bonus, p.deductions, safeAmount, p.medicalAllowance ?? 0, p.pfDeduction ?? 0),
                                    updatedAt: nowIso
                                } : p
                        }["TenantProvider.useCallback[setEmployeeLeaveDeduction]"])
                    };
                }
            }["TenantProvider.useCallback[setEmployeeLeaveDeduction]"]);
            if (!input.silentToast) {
                setToast({
                    id: `toast-${Date.now()}`,
                    title: safeAmount === 0 ? `Leave deduction waived (${input.label ?? 'Employee'})` : `Leave deduction saved (${input.label ?? 'Employee'})`,
                    description: `${input.monthKey} · Applied leave deduction set to ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatPKR"])(safeAmount)}.`,
                    variant: 'success'
                });
            }
            return {
                ok: true,
                amount: safeAmount
            };
        }
    }["TenantProvider.useCallback[setEmployeeLeaveDeduction]"], [
        state.activeRole,
        state.activeSchoolId
    ]);
    const resetDemoData = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[resetDemoData]": ()=>{
            if ("TURBOPACK compile-time truthy", 1) {
                try {
                    window.localStorage.removeItem(STORAGE_KEY);
                } catch  {
                // ignore
                }
            }
            setState({
                "TenantProvider.useCallback[resetDemoData]": (prev)=>({
                        ...DEFAULT_STATE,
                        // Keep the user logged in if they triggered reset while signed into a pre-seeded account
                        currentUser: prev.currentUser && __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_AUTH_ACCOUNTS"].some({
                            "TenantProvider.useCallback[resetDemoData]": (a)=>a.email.toLowerCase() === prev.currentUser?.email.toLowerCase()
                        }["TenantProvider.useCallback[resetDemoData]"]) ? prev.currentUser : null,
                        activeRole: prev.currentUser && __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_AUTH_ACCOUNTS"].some({
                            "TenantProvider.useCallback[resetDemoData]": (a)=>a.email.toLowerCase() === prev.currentUser?.email.toLowerCase()
                        }["TenantProvider.useCallback[resetDemoData]"]) ? prev.currentUser.role : DEFAULT_STATE.activeRole,
                        activeSchoolId: prev.currentUser?.schoolId && __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_SCHOOLS"].some({
                            "TenantProvider.useCallback[resetDemoData]": (s)=>s.id === prev.currentUser?.schoolId
                        }["TenantProvider.useCallback[resetDemoData]"]) ? prev.currentUser.schoolId : DEFAULT_STATE.activeSchoolId
                    })
            }["TenantProvider.useCallback[resetDemoData]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: 'Demo workspace reset',
                description: 'Restored all pre-seeded campuses, demo accounts, HR records, attendance, marks, homework, calendar, and lesson plans.',
                variant: 'info'
            });
        }
    }["TenantProvider.useCallback[resetDemoData]"], []);
    const activeSchool = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[activeSchool]": ()=>{
            return state.schools.find({
                "TenantProvider.useMemo[activeSchool]": (s)=>s.id === state.activeSchoolId
            }["TenantProvider.useMemo[activeSchool]"]) ?? state.schools[0];
        }
    }["TenantProvider.useMemo[activeSchool]"], [
        state.schools,
        state.activeSchoolId
    ]);
    const mainSchools = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[mainSchools]": ()=>{
            return state.schools.filter({
                "TenantProvider.useMemo[mainSchools]": (s)=>s.parentSchoolId === null
            }["TenantProvider.useMemo[mainSchools]"]);
        }
    }["TenantProvider.useMemo[mainSchools]"], [
        state.schools
    ]);
    const activePlans = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[activePlans]": ()=>{
            return state.plans.filter({
                "TenantProvider.useMemo[activePlans]": (p)=>p.isActive
            }["TenantProvider.useMemo[activePlans]"]);
        }
    }["TenantProvider.useMemo[activePlans]"], [
        state.plans
    ]);
    const parentSchool = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[parentSchool]": ()=>{
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getParentSchool"])(state.schools, activeSchool);
        }
    }["TenantProvider.useMemo[parentSchool]"], [
        state.schools,
        activeSchool
    ]);
    const [accessCheckNowMs, setAccessCheckNowMs] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(0);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "TenantProvider.useEffect": ()=>{
            if (!isHydrated || ("TURBOPACK compile-time value", "object") === 'undefined') return;
            setAccessCheckNowMs(Date.now());
            const candidates = [];
            if (activeSchool?.subscriptionStatus === 'trial' && activeSchool.trialEndsAt) {
                const endMs = new Date(activeSchool.trialEndsAt).getTime();
                if (Number.isFinite(endMs) && endMs > Date.now()) candidates.push(endMs);
            }
            if (parentSchool?.subscriptionStatus === 'trial' && parentSchool.trialEndsAt) {
                const endMs = new Date(parentSchool.trialEndsAt).getTime();
                if (Number.isFinite(endMs) && endMs > Date.now()) candidates.push(endMs);
            }
            if (candidates.length === 0) return;
            const soonestMs = Math.min(...candidates);
            const delayMs = Math.min(Math.max(1000, soonestMs - Date.now() + 250), 2_147_483_000);
            const timer = window.setTimeout({
                "TenantProvider.useEffect.timer": ()=>{
                    setAccessCheckNowMs(Date.now());
                }
            }["TenantProvider.useEffect.timer"], delayMs);
            return ({
                "TenantProvider.useEffect": ()=>window.clearTimeout(timer)
            })["TenantProvider.useEffect"];
        }
    }["TenantProvider.useEffect"], [
        isHydrated,
        activeSchool?.id,
        activeSchool?.subscriptionStatus,
        activeSchool?.trialEndsAt,
        parentSchool?.id,
        parentSchool?.subscriptionStatus,
        parentSchool?.trialEndsAt
    ]);
    const tenantLockStatus = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[tenantLockStatus]": ()=>{
            const own = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getSchoolAccessBlockStatus"])(activeSchool, accessCheckNowMs);
            if (own.isBlocked) return own;
            if (parentSchool) {
                const parentStatus = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getSchoolAccessBlockStatus"])(parentSchool, accessCheckNowMs);
                if (parentStatus.isBlocked) return parentStatus;
            }
            return own;
        }
    }["TenantProvider.useMemo[tenantLockStatus]"], [
        activeSchool,
        parentSchool,
        accessCheckNowMs
    ]);
    // CRITICAL EXEMPTION: Never lock out SUPER_ADMIN or platform-level ASSOCIATE_ADMIN.
    const isTenantLocked = state.activeRole !== 'SUPER_ADMIN' && state.activeRole !== 'ASSOCIATE_ADMIN' && tenantLockStatus.isBlocked;
    const activeBranches = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[activeBranches]": ()=>{
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canCreateBranch"])(activeSchool)) return [];
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getChildBranches"])(state.schools, activeSchool.id);
        }
    }["TenantProvider.useMemo[activeBranches]"], [
        state.schools,
        activeSchool
    ]);
    const activeChild = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[activeChild]": ()=>{
            return state.linkedChildren.find({
                "TenantProvider.useMemo[activeChild]": (c)=>c.id === state.activeChildId
            }["TenantProvider.useMemo[activeChild]"]) ?? state.linkedChildren[0];
        }
    }["TenantProvider.useMemo[activeChild]"], [
        state.linkedChildren,
        state.activeChildId
    ]);
    const activeStaffMembers = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[activeStaffMembers]": ()=>state.staffMembers.filter({
                "TenantProvider.useMemo[activeStaffMembers]": (s)=>s.schoolId === activeSchool.id && !(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isPrincipalOwnerStaffRecord"])(s, state.schools, state.authAccounts)
            }["TenantProvider.useMemo[activeStaffMembers]"])
    }["TenantProvider.useMemo[activeStaffMembers]"], [
        state.staffMembers,
        activeSchool.id,
        state.schools,
        state.authAccounts
    ]);
    const activeStudents = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[activeStudents]": ()=>state.students.filter({
                "TenantProvider.useMemo[activeStudents]": (s)=>s.schoolId === activeSchool.id
            }["TenantProvider.useMemo[activeStudents]"])
    }["TenantProvider.useMemo[activeStudents]"], [
        state.students,
        activeSchool.id
    ]);
    const activeEmployeeAttendance = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[activeEmployeeAttendance]": ()=>state.employeeAttendance.filter({
                "TenantProvider.useMemo[activeEmployeeAttendance]": (r)=>r.schoolId === activeSchool.id
            }["TenantProvider.useMemo[activeEmployeeAttendance]"])
    }["TenantProvider.useMemo[activeEmployeeAttendance]"], [
        state.employeeAttendance,
        activeSchool.id
    ]);
    const activeStudentAttendance = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[activeStudentAttendance]": ()=>state.studentAttendance.filter({
                "TenantProvider.useMemo[activeStudentAttendance]": (r)=>r.schoolId === activeSchool.id
            }["TenantProvider.useMemo[activeStudentAttendance]"])
    }["TenantProvider.useMemo[activeStudentAttendance]"], [
        state.studentAttendance,
        activeSchool.id
    ]);
    const activeLeaveRequests = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[activeLeaveRequests]": ()=>state.leaveRequests.filter({
                "TenantProvider.useMemo[activeLeaveRequests]": (r)=>r.schoolId === activeSchool.id
            }["TenantProvider.useMemo[activeLeaveRequests]"])
    }["TenantProvider.useMemo[activeLeaveRequests]"], [
        state.leaveRequests,
        activeSchool.id
    ]);
    const activeExamMarks = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[activeExamMarks]": ()=>state.examMarks.filter({
                "TenantProvider.useMemo[activeExamMarks]": (r)=>r.schoolId === activeSchool.id
            }["TenantProvider.useMemo[activeExamMarks]"])
    }["TenantProvider.useMemo[activeExamMarks]"], [
        state.examMarks,
        activeSchool.id
    ]);
    const activeHomeworkItems = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[activeHomeworkItems]": ()=>state.homeworkItems.filter({
                "TenantProvider.useMemo[activeHomeworkItems]": (r)=>r.schoolId === activeSchool.id
            }["TenantProvider.useMemo[activeHomeworkItems]"])
    }["TenantProvider.useMemo[activeHomeworkItems]"], [
        state.homeworkItems,
        activeSchool.id
    ]);
    const activeCalendarEvents = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[activeCalendarEvents]": ()=>state.calendarEvents.filter({
                "TenantProvider.useMemo[activeCalendarEvents]": (r)=>r.schoolId === activeSchool.id
            }["TenantProvider.useMemo[activeCalendarEvents]"])
    }["TenantProvider.useMemo[activeCalendarEvents]"], [
        state.calendarEvents,
        activeSchool.id
    ]);
    const activeLessonPlans = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[activeLessonPlans]": ()=>state.lessonPlans.filter({
                "TenantProvider.useMemo[activeLessonPlans]": (r)=>r.schoolId === activeSchool.id
            }["TenantProvider.useMemo[activeLessonPlans]"])
    }["TenantProvider.useMemo[activeLessonPlans]"], [
        state.lessonPlans,
        activeSchool.id
    ]);
    const canAccessFeeSlips = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canViewFinancials"])(state.activeRole) || (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["hasAssociatePermission"])(state.currentUser, 'fee_slips');
    const canAccessPayroll = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canViewFinancials"])(state.activeRole) || (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["hasAssociatePermission"])(state.currentUser, 'payroll');
    const activeDriverPayslips = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[activeDriverPayslips]": ()=>canAccessPayroll ? state.driverPayslips.filter({
                "TenantProvider.useMemo[activeDriverPayslips]": (p)=>p.schoolId === activeSchool.id
            }["TenantProvider.useMemo[activeDriverPayslips]"]) : []
    }["TenantProvider.useMemo[activeDriverPayslips]"], [
        canAccessPayroll,
        state.driverPayslips,
        activeSchool.id
    ]);
    const activeStaffPayslips = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[activeStaffPayslips]": ()=>canAccessPayroll ? state.staffPayslips.filter({
                "TenantProvider.useMemo[activeStaffPayslips]": (p)=>p.schoolId === activeSchool.id
            }["TenantProvider.useMemo[activeStaffPayslips]"]) : []
    }["TenantProvider.useMemo[activeStaffPayslips]"], [
        canAccessPayroll,
        state.staffPayslips,
        activeSchool.id
    ]);
    const activeFeeSlips = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[activeFeeSlips]": ()=>canAccessFeeSlips ? state.feeSlips.filter({
                "TenantProvider.useMemo[activeFeeSlips]": (slip)=>slip.schoolId === activeSchool.id
            }["TenantProvider.useMemo[activeFeeSlips]"]) : []
    }["TenantProvider.useMemo[activeFeeSlips]"], [
        canAccessFeeSlips,
        state.feeSlips,
        activeSchool.id
    ]);
    const scopedTenantPayments = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[scopedTenantPayments]": ()=>{
            if (state.activeRole === 'SUPER_ADMIN') {
                return state.tenantPayments;
            }
            if (state.activeRole === 'ASSOCIATE_ADMIN' && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["hasAssociatePermission"])(state.currentUser, 'payment_approvals')) {
                return state.tenantPayments;
            }
            if (state.activeRole === 'SCHOOL_ADMIN') {
                return state.tenantPayments.filter({
                    "TenantProvider.useMemo[scopedTenantPayments]": (p)=>p.schoolId === activeSchool.id
                }["TenantProvider.useMemo[scopedTenantPayments]"]);
            }
            return [];
        }
    }["TenantProvider.useMemo[scopedTenantPayments]"], [
        state.activeRole,
        state.currentUser,
        state.tenantPayments,
        activeSchool.id
    ]);
    const activeBankSettings = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[activeBankSettings]": ()=>state.bankAccountsBySchool[activeSchool.id] ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createDefaultBankAccountSettings"])(activeSchool.name)
    }["TenantProvider.useMemo[activeBankSettings]"], [
        state.bankAccountsBySchool,
        activeSchool.id,
        activeSchool.name
    ]);
    const activeLateFeePolicy = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[activeLateFeePolicy]": ()=>state.lateFeePolicyBySchool[activeSchool.id] ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createDefaultLateFeePolicy"])()
    }["TenantProvider.useMemo[activeLateFeePolicy]"], [
        state.lateFeePolicyBySchool,
        activeSchool.id
    ]);
    const activeCustomSubjects = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[activeCustomSubjects]": ()=>state.customSubjectsBySchool[activeSchool.id] ?? []
    }["TenantProvider.useMemo[activeCustomSubjects]"], [
        state.customSubjectsBySchool,
        activeSchool.id
    ]);
    const availableSubjects = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[availableSubjects]": ()=>{
            const seen = new Set();
            const merged = [];
            for (const subj of [
                ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_SUBJECTS"],
                ...activeCustomSubjects
            ]){
                const key = subj.trim().toLowerCase();
                if (key && !seen.has(key)) {
                    seen.add(key);
                    merged.push(subj.trim());
                }
            }
            return merged;
        }
    }["TenantProvider.useMemo[availableSubjects]"], [
        activeCustomSubjects
    ]);
    const classSectionsByCampus = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[classSectionsByCampus]": ()=>{
            const rawCampusMap = state.classSectionsBySchool[activeSchool.id];
            const map = {};
            for (const cls of __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ALL_CLASS_OPTIONS"]){
                const list = rawCampusMap?.[cls];
                map[cls] = Array.isArray(list) && list.length > 0 ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sortSectionLabels"])(list) : [
                    ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_CLASS_SECTIONS"]
                ];
            }
            return map;
        }
    }["TenantProvider.useMemo[classSectionsByCampus]"], [
        state.classSectionsBySchool,
        activeSchool.id
    ]);
    const allCampusSections = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[allCampusSections]": ()=>{
            const merged = [];
            for (const cls of __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ALL_CLASS_OPTIONS"]){
                merged.push(...classSectionsByCampus[cls] ?? __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_CLASS_SECTIONS"]);
            }
            const sorted = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sortSectionLabels"])(merged);
            return sorted.length > 0 ? sorted : [
                ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_CLASS_SECTIONS"]
            ];
        }
    }["TenantProvider.useMemo[allCampusSections]"], [
        classSectionsByCampus
    ]);
    const getSectionsForClass = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[getSectionsForClass]": (className)=>{
            if (!className || className === 'ALL') {
                return allCampusSections;
            }
            const normalized = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(className);
            return classSectionsByCampus[normalized] ?? [
                ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_CLASS_SECTIONS"]
            ];
        }
    }["TenantProvider.useCallback[getSectionsForClass]"], [
        allCampusSections,
        classSectionsByCampus
    ]);
    const campusStaffRoles = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[campusStaffRoles]": ()=>{
            const persisted = state.staffRolesBySchool[activeSchool.id] ?? [
                ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_STAFF_ROLES"]
            ];
            const assigned = activeStaffMembers.map({
                "TenantProvider.useMemo[campusStaffRoles].assigned": (stf)=>stf.roleTitle
            }["TenantProvider.useMemo[campusStaffRoles].assigned"]);
            const merged = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sortStaffRoleLabels"])([
                ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PROTECTED_SYSTEM_STAFF_ROLES"],
                ...persisted,
                ...assigned
            ]);
            return merged.length > 0 ? merged : [
                ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_STAFF_ROLES"]
            ];
        }
    }["TenantProvider.useMemo[campusStaffRoles]"], [
        state.staffRolesBySchool,
        activeSchool.id,
        activeStaffMembers
    ]);
    const activeStudentSubmissions = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[activeStudentSubmissions]": ()=>{
            const scoped = {};
            for (const [key, submission] of Object.entries(state.studentSubmissions)){
                if (submission.schoolId === activeSchool.id) {
                    scoped[key] = submission;
                }
            }
            return scoped;
        }
    }["TenantProvider.useMemo[activeStudentSubmissions]"], [
        state.studentSubmissions,
        activeSchool.id
    ]);
    const isSuperAdminSession = state.currentUser?.role === 'SUPER_ADMIN';
    const isAssociateAccountDeactivated = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[isAssociateAccountDeactivated]": ()=>{
            if (state.currentUser?.role !== 'ASSOCIATE_ADMIN') return false;
            if (state.currentUser.isActive === false) return true;
            const match = state.associateAdmins.find({
                "TenantProvider.useMemo[isAssociateAccountDeactivated].match": (a)=>a.id === state.currentUser?.id || a.email.toLowerCase() === state.currentUser?.email.toLowerCase()
            }["TenantProvider.useMemo[isAssociateAccountDeactivated].match"]);
            return !match || match.isActive === false;
        }
    }["TenantProvider.useMemo[isAssociateAccountDeactivated]"], [
        state.currentUser,
        state.associateAdmins
    ]);
    const hasPermission = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[hasPermission]": (moduleKey)=>{
            if (state.activeRole === 'SUPER_ADMIN' && state.currentUser?.role === 'SUPER_ADMIN') {
                return true;
            }
            if (state.activeRole === 'ASSOCIATE_ADMIN') {
                if (isAssociateAccountDeactivated) return false;
                return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["hasAssociatePermission"])(state.currentUser, moduleKey);
            }
            return false;
        }
    }["TenantProvider.useCallback[hasPermission]"], [
        state.activeRole,
        state.currentUser,
        isAssociateAccountDeactivated
    ]);
    const isImpersonating = false;
    const currentStudent = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[currentStudent]": ()=>{
            if (state.currentUser?.role !== 'STUDENT_PARENT') return null;
            return state.students.find({
                "TenantProvider.useMemo[currentStudent]": (s)=>s.id === state.currentUser?.studentId
            }["TenantProvider.useMemo[currentStudent]"]) ?? state.students.find({
                "TenantProvider.useMemo[currentStudent]": (s)=>s.loginId.toLowerCase() === state.currentUser?.email.toLowerCase()
            }["TenantProvider.useMemo[currentStudent]"]) ?? null;
        }
    }["TenantProvider.useMemo[currentStudent]"], [
        state.currentUser,
        state.students
    ]);
    const currentStaffMember = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[currentStaffMember]": ()=>{
            if (state.currentUser) {
                return findStaffMemberForUser(state.currentUser, state.staffMembers, activeSchool.id);
            }
            if (state.activeRole === 'TEACHER') {
                const campusStaff = state.staffMembers.filter({
                    "TenantProvider.useMemo[currentStaffMember].campusStaff": (s)=>s.schoolId === activeSchool.id
                }["TenantProvider.useMemo[currentStaffMember].campusStaff"]);
                return campusStaff.find({
                    "TenantProvider.useMemo[currentStaffMember]": (s)=>s.roleTitle === 'Teacher'
                }["TenantProvider.useMemo[currentStaffMember]"]) ?? campusStaff[0] ?? null;
            }
            return null;
        }
    }["TenantProvider.useMemo[currentStaffMember]"], [
        state.currentUser,
        state.activeRole,
        state.staffMembers,
        activeSchool.id
    ]);
    // Strictly isolated self-service PF ledger: ONLY aggregates the logged-in employee's own saved payslips.
    // Never exposes other employees' payroll or weakens `activeStaffPayslips` RBAC.
    const myOwnPfLedger = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[myOwnPfLedger]": ()=>{
            if (!currentStaffMember) return null;
            if (state.activeRole === 'STUDENT_PARENT') return null;
            const ownRecords = state.staffPayslips.filter({
                "TenantProvider.useMemo[myOwnPfLedger].ownRecords": (p)=>p.schoolId === activeSchool.id && p.staffId === currentStaffMember.id
            }["TenantProvider.useMemo[myOwnPfLedger].ownRecords"]);
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$payroll$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["computeEmployeeCumulativePfLedger"])(currentStaffMember.id, ownRecords, {
                schoolId: activeSchool.id
            });
        }
    }["TenantProvider.useMemo[myOwnPfLedger]"], [
        currentStaffMember,
        state.activeRole,
        state.staffPayslips,
        activeSchool.id
    ]);
    const isDriverSession = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[isDriverSession]": ()=>{
            if (state.activeRole === 'SUPER_ADMIN' || state.activeRole === 'ASSOCIATE_ADMIN' || state.activeRole === 'SCHOOL_ADMIN' || state.activeRole === 'STAFF_ADMIN' || state.activeRole === 'STUDENT_PARENT') {
                return false;
            }
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isDriverStaffRecord"])(currentStaffMember);
        }
    }["TenantProvider.useMemo[isDriverSession]"], [
        state.activeRole,
        currentStaffMember
    ]);
    // Strictly scoped to logged-in school employee (teacher/staff) inside activeSchool.id.
    // HR-created custom Driver accounts (`isDriverStaffRecord`) are 100% exempt from Campus GPS geofencing.
    const recordSelfGpsAttendance = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[recordSelfGpsAttendance]": (input)=>{
            if (state.activeRole === 'STUDENT_PARENT' || !currentStaffMember) {
                return {
                    ok: false,
                    reason: 'UNAUTHORIZED',
                    error: 'Mobile self-attendance is available only for linked school employees.'
                };
            }
            if (currentStaffMember.schoolId !== activeSchool.id) {
                return {
                    ok: false,
                    reason: 'UNAUTHORIZED',
                    error: 'Employee profile does not belong to the active campus.'
                };
            }
            const driverExempt = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isDriverStaffRecord"])(currentStaffMember);
            let verificationDistance;
            let safeAccuracy;
            let safeLat;
            let safeLng;
            if (!driverExempt) {
                const lat = typeof input.latitude === 'number' ? input.latitude : NaN;
                const lng = typeof input.longitude === 'number' ? input.longitude : NaN;
                const verification = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$geofence$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["verifyCampusGeofence"])(lat, lng, input.accuracyMeters, activeSchool.attendanceGeofence);
                if (!verification.allowed) {
                    return {
                        ok: false,
                        reason: verification.reason,
                        distanceMeters: verification.distanceMeters,
                        error: verification.message
                    };
                }
                verificationDistance = verification.distanceMeters;
                safeAccuracy = typeof input.accuracyMeters === 'number' && Number.isFinite(input.accuracyMeters) ? Math.max(0, Math.round(input.accuracyMeters)) : undefined;
                safeLat = Number(lat.toFixed(6));
                safeLng = Number(lng.toFixed(6));
            }
            const now = new Date();
            const todayPKT = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getCurrentKarachiDateIso"])(now);
            const nowHHMM = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getCurrentKarachiHHMM"])(now);
            const reconciledBase = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["reconcileAutoCheckOutAt5PM"])(state.employeeAttendance, now).records;
            const existing = reconciledBase.find({
                "TenantProvider.useCallback[recordSelfGpsAttendance].existing": (rec)=>rec.schoolId === activeSchool.id && rec.staffId === currentStaffMember.id && rec.date === todayPKT
            }["TenantProvider.useCallback[recordSelfGpsAttendance].existing"]);
            if (input.action === 'CHECK_IN') {
                if (existing?.checkInTime) {
                    return {
                        ok: false,
                        reason: 'ALREADY_RECORDED',
                        distanceMeters: verificationDistance,
                        gpsExempt: driverExempt,
                        timePKT: existing.checkInTime,
                        status: existing.status,
                        date: todayPKT,
                        error: `Already checked in today at ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatTime12PKT"])(existing.checkInTime)} PKT.`
                    };
                }
                const shiftStart = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeShiftStartTime"])(existing?.appliedShiftStartTime ?? currentStaffMember.shiftStartTime);
                const shiftEnd = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeShiftEndTime"])(existing?.appliedShiftEndTime ?? currentStaffMember.shiftEndTime);
                const graceMins = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeGraceMinutes"])(existing?.appliedGraceMinutes ?? currentStaffMember.graceMinutes);
                const evalRes = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["evaluateCheckInLateness"])(nowHHMM, shiftStart, graceMins);
                const nextStatus = evalRes.isLate ? 'Late' : 'Present';
                const nextRecord = {
                    id: existing?.id ?? `ea-${activeSchool.id}-${currentStaffMember.id}-${todayPKT}`,
                    schoolId: activeSchool.id,
                    staffId: currentStaffMember.id,
                    date: todayPKT,
                    status: nextStatus,
                    remarks: existing?.remarks || (driverExempt ? 'Driver Check-In (GPS Exempt)' : `Mobile GPS Check-In (${verificationDistance ?? 0}m)`),
                    checkInTime: nowHHMM,
                    ...existing?.checkOutTime ? {
                        checkOutTime: existing.checkOutTime
                    } : {},
                    ...existing?.autoCheckedOut ? {
                        autoCheckedOut: true
                    } : {},
                    ...existing?.checkoutSource ? {
                        checkoutSource: existing.checkoutSource
                    } : {},
                    isLate: evalRes.isLate,
                    lateMinutes: evalRes.lateMinutes,
                    appliedShiftStartTime: shiftStart,
                    appliedShiftEndTime: shiftEnd,
                    appliedGraceMinutes: graceMins,
                    source: 'MOBILE_GPS',
                    locationVerified: !driverExempt,
                    ...!driverExempt && verificationDistance !== undefined ? {
                        distanceMeters: verificationDistance
                    } : {},
                    ...!driverExempt && safeAccuracy !== undefined ? {
                        accuracyMeters: safeAccuracy
                    } : {},
                    ...!driverExempt && safeLat !== undefined ? {
                        capturedLat: safeLat
                    } : {},
                    ...!driverExempt && safeLng !== undefined ? {
                        capturedLng: safeLng
                    } : {}
                };
                setState({
                    "TenantProvider.useCallback[recordSelfGpsAttendance]": (prev)=>{
                        const reconciledPrev = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["reconcileAutoCheckOutAt5PM"])(prev.employeeAttendance, now).records;
                        return {
                            ...prev,
                            staffMembers: prev.staffMembers.map({
                                "TenantProvider.useCallback[recordSelfGpsAttendance]": (stf)=>stf.id === currentStaffMember.id && stf.schoolId === activeSchool.id ? {
                                        ...stf,
                                        status: 'Active'
                                    } : stf
                            }["TenantProvider.useCallback[recordSelfGpsAttendance]"]),
                            employeeAttendance: [
                                nextRecord,
                                ...reconciledPrev.filter({
                                    "TenantProvider.useCallback[recordSelfGpsAttendance]": (rec)=>!(rec.schoolId === activeSchool.id && rec.staffId === currentStaffMember.id && rec.date === todayPKT)
                                }["TenantProvider.useCallback[recordSelfGpsAttendance]"])
                            ]
                        };
                    }
                }["TenantProvider.useCallback[recordSelfGpsAttendance]"]);
                setToast({
                    id: `toast-${Date.now()}`,
                    title: `Checked in (${nextStatus})`,
                    description: driverExempt ? `Driver GPS-exempt check-in recorded at ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatTime12PKT"])(nowHHMM)} PKT.` : `Verified on campus (${verificationDistance ?? 0}m) at ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatTime12PKT"])(nowHHMM)} PKT.`,
                    variant: 'success'
                });
                return {
                    ok: true,
                    distanceMeters: verificationDistance,
                    gpsExempt: driverExempt,
                    timePKT: nowHHMM,
                    status: nextStatus,
                    date: todayPKT
                };
            }
            // CHECK_OUT — preserves existing checkInTime, status, isLate, and lateMinutes untouched.
            if (existing?.checkOutTime) {
                return {
                    ok: false,
                    reason: 'ALREADY_RECORDED',
                    distanceMeters: verificationDistance,
                    gpsExempt: driverExempt,
                    timePKT: existing.checkOutTime,
                    status: existing.status,
                    date: todayPKT,
                    error: existing.autoCheckedOut ? `Auto-checked out at ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatTime12PKT"])(existing.checkOutTime || __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AUTO_CHECKOUT_TIME_PKT"])} PKT by system. Contact HR if a correction is needed.` : `Already checked out today at ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatTime12PKT"])(existing.checkOutTime)} PKT.`
                };
            }
            const shiftStart = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeShiftStartTime"])(existing?.appliedShiftStartTime ?? currentStaffMember.shiftStartTime);
            const shiftEnd = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeShiftEndTime"])(existing?.appliedShiftEndTime ?? currentStaffMember.shiftEndTime);
            const graceMins = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeGraceMinutes"])(existing?.appliedGraceMinutes ?? currentStaffMember.graceMinutes);
            const preservedStatus = existing?.status ?? 'Present';
            const nextRecord = {
                id: existing?.id ?? `ea-${activeSchool.id}-${currentStaffMember.id}-${todayPKT}`,
                schoolId: activeSchool.id,
                staffId: currentStaffMember.id,
                date: todayPKT,
                status: preservedStatus,
                remarks: existing?.remarks || (driverExempt ? 'Driver Check-Out (GPS Exempt)' : `Mobile GPS Check-Out (${verificationDistance ?? 0}m)`),
                ...existing?.checkInTime ? {
                    checkInTime: existing.checkInTime
                } : {},
                checkOutTime: nowHHMM,
                checkoutSource: 'MOBILE_GPS',
                ...existing?.isLate !== undefined ? {
                    isLate: existing.isLate
                } : {},
                ...existing?.lateMinutes !== undefined ? {
                    lateMinutes: existing.lateMinutes
                } : {},
                ...existing?.manualOverride ? {
                    manualOverride: true
                } : {},
                appliedShiftStartTime: shiftStart,
                appliedShiftEndTime: shiftEnd,
                appliedGraceMinutes: graceMins,
                source: 'MOBILE_GPS',
                locationVerified: !driverExempt,
                ...!driverExempt && verificationDistance !== undefined ? {
                    distanceMeters: verificationDistance
                } : {},
                ...!driverExempt && safeAccuracy !== undefined ? {
                    accuracyMeters: safeAccuracy
                } : {},
                ...!driverExempt && safeLat !== undefined ? {
                    capturedLat: safeLat
                } : {},
                ...!driverExempt && safeLng !== undefined ? {
                    capturedLng: safeLng
                } : {}
            };
            setState({
                "TenantProvider.useCallback[recordSelfGpsAttendance]": (prev)=>{
                    const reconciledPrev = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["reconcileAutoCheckOutAt5PM"])(prev.employeeAttendance, now).records;
                    return {
                        ...prev,
                        employeeAttendance: [
                            nextRecord,
                            ...reconciledPrev.filter({
                                "TenantProvider.useCallback[recordSelfGpsAttendance]": (rec)=>!(rec.schoolId === activeSchool.id && rec.staffId === currentStaffMember.id && rec.date === todayPKT)
                            }["TenantProvider.useCallback[recordSelfGpsAttendance]"])
                        ]
                    };
                }
            }["TenantProvider.useCallback[recordSelfGpsAttendance]"]);
            setToast({
                id: `toast-${Date.now()}`,
                title: driverExempt ? 'Checked out (Driver GPS-Exempt)' : 'Checked out (GPS Verified)',
                description: driverExempt ? `Recorded GPS-exempt check-out at ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatTime12PKT"])(nowHHMM)} PKT.` : `Recorded check-out at ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatTime12PKT"])(nowHHMM)} PKT (${verificationDistance ?? 0}m from campus).`,
                variant: 'success'
            });
            return {
                ok: true,
                distanceMeters: verificationDistance,
                gpsExempt: driverExempt,
                timePKT: nowHHMM,
                status: preservedStatus,
                date: todayPKT
            };
        }
    }["TenantProvider.useCallback[recordSelfGpsAttendance]"], [
        state.activeRole,
        state.employeeAttendance,
        currentStaffMember,
        activeSchool.id,
        activeSchool.attendanceGeofence
    ]);
    const activeDrivers = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[activeDrivers]": ()=>{
            if (isDriverSession) {
                return state.drivers.filter({
                    "TenantProvider.useMemo[activeDrivers]": (d)=>d.schoolId === activeSchool.id
                }["TenantProvider.useMemo[activeDrivers]"]);
            }
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$transport$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getScopedDriversForRole"])({
                role: state.activeRole,
                schoolId: activeSchool.id,
                drivers: state.drivers,
                students: state.students,
                teacher: currentStaffMember,
                parentStudentId: currentStudent?.id ?? null,
                parentRollNumber: activeChild?.rollNumber ?? null
            });
        }
    }["TenantProvider.useMemo[activeDrivers]"], [
        isDriverSession,
        state.activeRole,
        activeSchool.id,
        state.drivers,
        state.students,
        currentStaffMember,
        currentStudent?.id,
        activeChild?.rollNumber
    ]);
    const getUserDisplayRoleLabel = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "TenantProvider.useCallback[getUserDisplayRoleLabel]": (user)=>{
            const targetUser = user === undefined ? state.currentUser : user;
            if (!targetUser) {
                return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getUserDisplayRoleLabel"])({
                    role: state.activeRole,
                    staffMember: null
                });
            }
            const matchedStaff = findStaffMemberForUser(targetUser, state.staffMembers, activeSchool.id);
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getUserDisplayRoleLabel"])({
                role: targetUser.role,
                staffMember: matchedStaff
            });
        }
    }["TenantProvider.useCallback[getUserDisplayRoleLabel]"], [
        state.currentUser,
        state.activeRole,
        state.staffMembers,
        activeSchool.id
    ]);
    const activeDisplayRoleLabel = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[activeDisplayRoleLabel]": ()=>{
            const matchedStaff = state.currentUser ? currentStaffMember : state.activeRole === 'TEACHER' ? currentStaffMember : null;
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getUserDisplayRoleLabel"])({
                role: state.activeRole,
                staffMember: matchedStaff
            });
        }
    }["TenantProvider.useMemo[activeDisplayRoleLabel]"], [
        state.currentUser,
        state.activeRole,
        currentStaffMember
    ]);
    const value = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TenantProvider.useMemo[value]": ()=>({
                isHydrated,
                currentUser: state.currentUser,
                currentStudent,
                currentStaffMember,
                myOwnPfLedger,
                activeDisplayRoleLabel,
                getUserDisplayRoleLabel,
                authAccounts: state.authAccounts,
                associateAdmins: state.activeRole === 'SUPER_ADMIN' && state.currentUser?.role === 'SUPER_ADMIN' ? state.associateAdmins : [],
                isSuperAdminSession,
                isDriverSession,
                isAssociateAccountDeactivated,
                hasPermission,
                isImpersonating,
                loginWithCredentials,
                logout,
                exitSuperAdminPreview,
                createAssociateAdmin,
                updateAssociateAdmin,
                toggleAssociateAdminStatus,
                deleteAssociateAdmin,
                // Core Multi-Tenant State
                schools: state.schools,
                plans: state.plans,
                activePlans,
                tenantPayments: scopedTenantPayments,
                platformPaymentAccounts: state.platformPaymentAccounts,
                mainSchools,
                activeSchool,
                parentSchool,
                activeBranches,
                canActiveSchoolCreateBranch: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canCreateBranch"])(activeSchool),
                isTenantLocked,
                tenantLockStatus,
                activeRole: state.activeRole,
                linkedChildren: state.linkedChildren,
                activeChild,
                sidebarCollapsed: state.sidebarCollapsed,
                toast,
                billingModalOpen,
                addChildModalOpen,
                staffMembers: state.staffMembers,
                activeStaffMembers,
                students: state.students,
                activeStudents,
                employeeAttendance: state.employeeAttendance,
                activeEmployeeAttendance,
                studentAttendance: state.studentAttendance,
                activeStudentAttendance,
                leaveRequests: state.leaveRequests,
                activeLeaveRequests,
                examMarks: state.examMarks,
                activeExamMarks,
                homeworkItems: state.homeworkItems,
                activeHomeworkItems,
                calendarEvents: state.calendarEvents,
                activeCalendarEvents,
                lessonPlans: state.lessonPlans,
                activeLessonPlans,
                drivers: state.drivers,
                activeDrivers,
                driverPayslips: canAccessPayroll ? state.driverPayslips : [],
                activeDriverPayslips,
                staffPayslips: canAccessPayroll ? state.staffPayslips : [],
                activeStaffPayslips,
                leaveDeductionOverrides: canAccessPayroll ? state.leaveDeductionOverrides : {},
                feeSlips: canAccessFeeSlips ? state.feeSlips : [],
                activeFeeSlips,
                activeBankSettings,
                activeLateFeePolicy,
                customSubjectsBySchool: state.customSubjectsBySchool,
                activeCustomSubjects,
                availableSubjects,
                classSectionsBySchool: state.classSectionsBySchool,
                classSectionsByCampus,
                allCampusSections,
                getSectionsForClass,
                staffRolesBySchool: state.staffRolesBySchool,
                campusStaffRoles,
                studentSubmissions: state.studentSubmissions,
                activeStudentSubmissions,
                openBillingModal,
                closeBillingModal,
                openAddChildModal,
                closeAddChildModal,
                setActiveSchoolId,
                setActiveRole,
                setActiveChildId,
                linkChild,
                setSidebarCollapsed,
                registerMainSchool,
                addBranchSchool,
                toggleSchoolActiveStatus,
                activateSubscriptionPlan,
                markTrialExpired,
                resetSchoolTrial,
                extendSchoolTrial,
                createPlan,
                updatePlan,
                deletePlan,
                togglePlanPopular,
                togglePlanArchived,
                updateTenantControls,
                setTenantModuleOverride,
                recordTenantPayment,
                updatePlatformPaymentAccounts,
                submitSubscriptionPayment,
                approveSubscriptionPayment,
                rejectSubscriptionPayment,
                addStaffMember,
                updateStaffMember,
                updateStaffClassAssignments,
                addStudent,
                updateStudentDetails,
                resetStudentPassword,
                saveEmployeeAttendance,
                updateSchoolAttendanceGeofence,
                recordSelfGpsAttendance,
                saveStudentAttendance,
                applyLeaveRequest,
                decideLeaveRequest,
                approvePaidLeave,
                approveUnpaidLeave,
                approveStudentLeave,
                rejectLeaveRequest,
                reviewLeaveRequest,
                saveExamMarks,
                publishExamMarks,
                createHomework,
                toggleHomeworkComplete,
                submitStudentHomeworkPdf,
                removeStudentHomeworkPdf,
                addCalendarEvent,
                deleteCalendarEvent,
                createLessonPlan,
                updateLessonPlan,
                updateLessonPlanStatus,
                reviewLessonPlan,
                addDriver,
                updateDriver,
                deleteDriver,
                assignStudentToDriver,
                createFeeSlip,
                updateFeeSlipStatus,
                updateFeeSlipExtraCharges,
                updateFeeSlipLateFee,
                bulkCreateFeeVouchers,
                updateBankAccountSettings,
                setActiveBankIbanMode,
                updateLateFeePolicy,
                upsertDriverPayslip,
                upsertStaffPayslip,
                getEmployeeLeaveDeduction,
                setEmployeeLeaveDeduction,
                addCustomSubject,
                removeCustomSubject,
                addClassSection,
                addSectionToClasses,
                removeClassSection,
                addStaffRole,
                removeStaffRole,
                dismissToast,
                showToast,
                resetDemoData
            })
    }["TenantProvider.useMemo[value]"], [
        isHydrated,
        state.currentUser,
        currentStudent,
        currentStaffMember,
        myOwnPfLedger,
        activeDisplayRoleLabel,
        getUserDisplayRoleLabel,
        state.authAccounts,
        state.associateAdmins,
        isSuperAdminSession,
        isDriverSession,
        isAssociateAccountDeactivated,
        hasPermission,
        isImpersonating,
        loginWithCredentials,
        logout,
        exitSuperAdminPreview,
        createAssociateAdmin,
        updateAssociateAdmin,
        toggleAssociateAdminStatus,
        deleteAssociateAdmin,
        canAccessFeeSlips,
        canAccessPayroll,
        state.schools,
        state.plans,
        activePlans,
        scopedTenantPayments,
        state.platformPaymentAccounts,
        mainSchools,
        activeSchool,
        parentSchool,
        activeBranches,
        isTenantLocked,
        tenantLockStatus,
        state.activeRole,
        state.linkedChildren,
        activeChild,
        state.sidebarCollapsed,
        toast,
        billingModalOpen,
        addChildModalOpen,
        state.staffMembers,
        activeStaffMembers,
        state.students,
        activeStudents,
        state.employeeAttendance,
        activeEmployeeAttendance,
        state.studentAttendance,
        activeStudentAttendance,
        state.leaveRequests,
        activeLeaveRequests,
        state.examMarks,
        activeExamMarks,
        state.homeworkItems,
        activeHomeworkItems,
        state.calendarEvents,
        activeCalendarEvents,
        state.lessonPlans,
        activeLessonPlans,
        state.drivers,
        activeDrivers,
        state.driverPayslips,
        activeDriverPayslips,
        state.staffPayslips,
        activeStaffPayslips,
        state.leaveDeductionOverrides,
        state.feeSlips,
        activeFeeSlips,
        activeBankSettings,
        activeLateFeePolicy,
        state.customSubjectsBySchool,
        activeCustomSubjects,
        availableSubjects,
        state.classSectionsBySchool,
        classSectionsByCampus,
        allCampusSections,
        getSectionsForClass,
        state.staffRolesBySchool,
        campusStaffRoles,
        state.studentSubmissions,
        activeStudentSubmissions,
        openBillingModal,
        closeBillingModal,
        openAddChildModal,
        closeAddChildModal,
        setActiveSchoolId,
        setActiveRole,
        setActiveChildId,
        linkChild,
        setSidebarCollapsed,
        registerMainSchool,
        addBranchSchool,
        toggleSchoolActiveStatus,
        activateSubscriptionPlan,
        markTrialExpired,
        resetSchoolTrial,
        extendSchoolTrial,
        createPlan,
        updatePlan,
        deletePlan,
        togglePlanPopular,
        togglePlanArchived,
        updateTenantControls,
        setTenantModuleOverride,
        recordTenantPayment,
        updatePlatformPaymentAccounts,
        submitSubscriptionPayment,
        approveSubscriptionPayment,
        rejectSubscriptionPayment,
        addStaffMember,
        updateStaffMember,
        updateStaffClassAssignments,
        addStudent,
        updateStudentDetails,
        resetStudentPassword,
        saveEmployeeAttendance,
        updateSchoolAttendanceGeofence,
        recordSelfGpsAttendance,
        saveStudentAttendance,
        applyLeaveRequest,
        decideLeaveRequest,
        approvePaidLeave,
        approveUnpaidLeave,
        approveStudentLeave,
        rejectLeaveRequest,
        reviewLeaveRequest,
        saveExamMarks,
        publishExamMarks,
        createHomework,
        toggleHomeworkComplete,
        submitStudentHomeworkPdf,
        removeStudentHomeworkPdf,
        addCalendarEvent,
        deleteCalendarEvent,
        createLessonPlan,
        updateLessonPlan,
        updateLessonPlanStatus,
        reviewLessonPlan,
        addDriver,
        updateDriver,
        deleteDriver,
        assignStudentToDriver,
        createFeeSlip,
        updateFeeSlipStatus,
        updateFeeSlipExtraCharges,
        updateFeeSlipLateFee,
        bulkCreateFeeVouchers,
        updateBankAccountSettings,
        setActiveBankIbanMode,
        updateLateFeePolicy,
        upsertDriverPayslip,
        upsertStaffPayslip,
        getEmployeeLeaveDeduction,
        setEmployeeLeaveDeduction,
        addCustomSubject,
        removeCustomSubject,
        addClassSection,
        addSectionToClasses,
        removeClassSection,
        addStaffRole,
        removeStaffRole,
        dismissToast,
        showToast,
        resetDemoData
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(TenantContext.Provider, {
        value: value,
        children: children
    }, void 0, false, {
        fileName: "[project]/src/context/TenantContext.tsx",
        lineNumber: 8802,
        columnNumber: 10
    }, this);
}
_s(TenantProvider, "1OVKrQJadP2qo3A5+nRjbPt1t5M=");
_c = TenantProvider;
function useTenant() {
    _s1();
    const ctx = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(TenantContext);
    if (!ctx) {
        throw new Error('useTenant must be used within a TenantProvider');
    }
    return ctx;
}
_s1(useTenant, "/dMy7t63NXD4eYACoT93CePwGrg=");
var _c;
__turbopack_context__.k.register(_c, "TenantProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/lib/attendance-utils.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "AUTO_CHECKOUT_MINUTES_PKT",
    ()=>AUTO_CHECKOUT_MINUTES_PKT,
    "AUTO_CHECKOUT_TIME_PKT",
    ()=>AUTO_CHECKOUT_TIME_PKT,
    "DEFAULT_GRACE_MINUTES",
    ()=>DEFAULT_GRACE_MINUTES,
    "DEFAULT_SHIFT_END_TIME",
    ()=>DEFAULT_SHIFT_END_TIME,
    "DEFAULT_SHIFT_START_TIME",
    ()=>DEFAULT_SHIFT_START_TIME,
    "LATES_PER_ABSENT",
    ()=>LATES_PER_ABSENT,
    "computeLateCutoffHHMM",
    ()=>computeLateCutoffHHMM,
    "computeLateToAbsentConversion",
    ()=>computeLateToAbsentConversion,
    "computeWorkedDurationLabel",
    ()=>computeWorkedDurationLabel,
    "evaluateCheckInLateness",
    ()=>evaluateCheckInLateness,
    "formatShiftTimePKT",
    ()=>formatShiftTimePKT,
    "formatShiftWindowPKT",
    ()=>formatShiftWindowPKT,
    "formatTime12PKT",
    ()=>formatTime12PKT,
    "formatTime24PKT",
    ()=>formatTime24PKT,
    "getCurrentKarachiDateIso",
    ()=>getCurrentKarachiDateIso,
    "getCurrentKarachiHHMM",
    ()=>getCurrentKarachiHHMM,
    "getEmployeeMonthlyLateSummary",
    ()=>getEmployeeMonthlyLateSummary,
    "isAttendanceRecordLate",
    ()=>isAttendanceRecordLate,
    "minutesToHHMM",
    ()=>minutesToHHMM,
    "normalizeGraceMinutes",
    ()=>normalizeGraceMinutes,
    "normalizeShiftEndTime",
    ()=>normalizeShiftEndTime,
    "normalizeShiftStartTime",
    ()=>normalizeShiftStartTime,
    "parseTimeToMinutes",
    ()=>parseTimeToMinutes,
    "reconcileAutoCheckOutAt5PM",
    ()=>reconcileAutoCheckOutAt5PM
]);
const DEFAULT_SHIFT_START_TIME = '08:00';
const DEFAULT_SHIFT_END_TIME = '14:00';
const DEFAULT_GRACE_MINUTES = 10;
const LATES_PER_ABSENT = 3;
const AUTO_CHECKOUT_TIME_PKT = '17:00';
const AUTO_CHECKOUT_MINUTES_PKT = 17 * 60;
function pad2(n) {
    return String(Math.floor(n)).padStart(2, '0');
}
function parseTimeToMinutes(value) {
    if (typeof value !== 'string') return null;
    const match = value.trim().match(/^(\d{1,2}):(\d{2})$/);
    if (!match) return null;
    const hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);
    if (!Number.isFinite(hours) || !Number.isFinite(minutes) || hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
        return null;
    }
    return hours * 60 + minutes;
}
function minutesToHHMM(totalMinutes) {
    const clamped = Math.min(1439, Math.max(0, Math.round(totalMinutes)));
    const h = Math.floor(clamped / 60);
    const m = clamped % 60;
    return `${pad2(h)}:${pad2(m)}`;
}
function normalizeShiftStartTime(value, fallback = DEFAULT_SHIFT_START_TIME) {
    const mins = parseTimeToMinutes(value);
    if (mins !== null) return minutesToHHMM(mins);
    const fallbackMins = parseTimeToMinutes(fallback);
    return fallbackMins !== null ? minutesToHHMM(fallbackMins) : DEFAULT_SHIFT_START_TIME;
}
function normalizeShiftEndTime(value, fallback = DEFAULT_SHIFT_END_TIME) {
    const mins = parseTimeToMinutes(value);
    if (mins !== null) return minutesToHHMM(mins);
    const fallbackMins = parseTimeToMinutes(fallback);
    return fallbackMins !== null ? minutesToHHMM(fallbackMins) : DEFAULT_SHIFT_END_TIME;
}
function normalizeGraceMinutes(value, fallback = DEFAULT_GRACE_MINUTES) {
    const parsed = typeof value === 'string' ? Number(value.trim()) : Number(value);
    if (value === null || value === undefined || value === '' || !Number.isFinite(parsed)) {
        const safeFallback = Number.isFinite(fallback) ? Math.max(0, Math.round(fallback)) : DEFAULT_GRACE_MINUTES;
        return Math.min(180, safeFallback);
    }
    return Math.min(180, Math.max(0, Math.round(parsed)));
}
function computeLateCutoffHHMM(shiftStartTime, graceMinutes) {
    const safeShift = normalizeShiftStartTime(shiftStartTime);
    const safeGrace = normalizeGraceMinutes(graceMinutes);
    const shiftMins = parseTimeToMinutes(safeShift) ?? 8 * 60;
    return minutesToHHMM(shiftMins + safeGrace);
}
function formatTime12PKT(hhmm) {
    const mins = parseTimeToMinutes(hhmm);
    if (mins === null) return '—';
    const h24 = Math.floor(mins / 60);
    const m = mins % 60;
    const suffix = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${pad2(h12)}:${pad2(m)} ${suffix}`;
}
function formatTime24PKT(hhmm) {
    const mins = parseTimeToMinutes(hhmm);
    if (mins === null) return '—';
    return minutesToHHMM(mins);
}
function formatShiftTimePKT(hhmm) {
    return formatTime12PKT(hhmm);
}
function formatShiftWindowPKT(shiftStartTime, shiftEndTime) {
    const start = normalizeShiftStartTime(shiftStartTime);
    const end = normalizeShiftEndTime(shiftEndTime);
    return `${formatTime12PKT(start)} – ${formatTime12PKT(end)} PKT`;
}
function computeWorkedDurationLabel(checkInTime, checkOutTime) {
    const inMins = parseTimeToMinutes(checkInTime);
    const outMins = parseTimeToMinutes(checkOutTime);
    if (inMins === null || outMins === null) return null;
    if (outMins < inMins) return null;
    const diff = outMins - inMins;
    const hours = Math.floor(diff / 60);
    const mins = diff % 60;
    if (hours === 0) return `${mins}m`;
    if (mins === 0) return `${hours}h`;
    return `${hours}h ${mins}m`;
}
function getCurrentKarachiDateIso(date = new Date()) {
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Karachi',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).format(date);
}
function getCurrentKarachiHHMM(date = new Date()) {
    const formatter = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Karachi',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    });
    const parts = formatter.formatToParts(date);
    const rawHour = parts.find((p)=>p.type === 'hour')?.value ?? '08';
    const rawMinute = parts.find((p)=>p.type === 'minute')?.value ?? '00';
    const hour = rawHour === '24' ? '00' : rawHour;
    return normalizeShiftStartTime(`${hour}:${rawMinute}`);
}
function reconcileAutoCheckOutAt5PM(records, now = new Date()) {
    if (!Array.isArray(records) || records.length === 0) {
        return {
            records,
            updatedCount: 0
        };
    }
    const todayPKT = getCurrentKarachiDateIso(now);
    const nowMinutesPKT = parseTimeToMinutes(getCurrentKarachiHHMM(now)) ?? 0;
    let updatedCount = 0;
    const nextRecords = records.map((rec)=>{
        if (!rec) return rec;
        const checkInMins = parseTimeToMinutes(rec.checkInTime);
        if (checkInMins === null) return rec;
        if (parseTimeToMinutes(rec.checkOutTime) !== null) return rec;
        const dateMatch = typeof rec.date === 'string' ? rec.date.trim().match(/^(\d{4}-\d{2}-\d{2})/) : null;
        if (!dateMatch) return rec;
        const dateIso = dateMatch[1];
        const isPastDate = dateIso < todayPKT;
        const isTodayAfter5PM = dateIso === todayPKT && nowMinutesPKT >= AUTO_CHECKOUT_MINUTES_PKT && checkInMins <= AUTO_CHECKOUT_MINUTES_PKT;
        if (!isPastDate && !isTodayAfter5PM) return rec;
        updatedCount += 1;
        const resolvedCheckOut = isPastDate && checkInMins > AUTO_CHECKOUT_MINUTES_PKT ? '23:59' : AUTO_CHECKOUT_TIME_PKT;
        return {
            ...rec,
            checkOutTime: resolvedCheckOut,
            autoCheckedOut: true,
            checkoutSource: 'SYSTEM_AUTO_5PM'
        };
    });
    return {
        records: updatedCount > 0 ? nextRecords : records,
        updatedCount
    };
}
function evaluateCheckInLateness(checkInTime, shiftStartTime, graceMinutes) {
    const safeShift = normalizeShiftStartTime(shiftStartTime);
    const safeGrace = normalizeGraceMinutes(graceMinutes);
    const shiftStartMinutes = parseTimeToMinutes(safeShift) ?? 8 * 60;
    const cutoffMinutes = Math.min(1439, shiftStartMinutes + safeGrace);
    const cutoffTime = minutesToHHMM(cutoffMinutes);
    const checkInMinutes = parseTimeToMinutes(checkInTime);
    if (checkInMinutes === null) {
        return {
            shiftStartTime: safeShift,
            graceMinutes: safeGrace,
            cutoffTime,
            shiftStartMinutes,
            cutoffMinutes,
            checkInTime: null,
            checkInMinutes: null,
            isLate: false,
            lateMinutes: 0,
            minutesPastShift: 0
        };
    }
    const normalizedCheckIn = minutesToHHMM(checkInMinutes);
    const isLate = checkInMinutes > cutoffMinutes;
    const lateMinutes = isLate ? checkInMinutes - cutoffMinutes : 0;
    const minutesPastShift = Math.max(0, checkInMinutes - shiftStartMinutes);
    return {
        shiftStartTime: safeShift,
        graceMinutes: safeGrace,
        cutoffTime,
        shiftStartMinutes,
        cutoffMinutes,
        checkInTime: normalizedCheckIn,
        checkInMinutes,
        isLate,
        lateMinutes,
        minutesPastShift
    };
}
function computeLateToAbsentConversion(lateCount) {
    const safeLateCount = Number.isFinite(lateCount) ? Math.max(0, Math.floor(lateCount)) : 0;
    const lateConvertedAbsents = Math.floor(safeLateCount / LATES_PER_ABSENT);
    const remainingLates = safeLateCount % LATES_PER_ABSENT;
    const latesUntilNextAbsent = remainingLates === 0 ? LATES_PER_ABSENT : LATES_PER_ABSENT - remainingLates;
    return {
        lateCount: safeLateCount,
        lateConvertedAbsents,
        remainingLates,
        latesUntilNextAbsent,
        ruleLabel: `${LATES_PER_ABSENT} Lates = 1 Absent`
    };
}
function isAttendanceRecordLate(rec, shiftStartTime, graceMinutes) {
    if (rec.status === 'Absent' || rec.status === 'Half Day' || rec.status === 'On Leave') {
        return false;
    }
    if (rec.status === 'Late') {
        return true;
    }
    // If explicitly overridden to Present, honor the manual override
    if (rec.manualOverride) {
        return false;
    }
    if (typeof rec.isLate === 'boolean') {
        return rec.isLate;
    }
    if (rec.checkInTime) {
        return evaluateCheckInLateness(rec.checkInTime, shiftStartTime, graceMinutes).isLate;
    }
    return false;
}
function getEmployeeMonthlyLateSummary(staffId, monthKey, attendanceRecords, options) {
    const normalizedMonthKey = (monthKey || '').trim().slice(0, 7);
    const byDate = new Map();
    for (const rec of attendanceRecords){
        if (!rec || rec.staffId !== staffId) continue;
        if (options?.schoolId && rec.schoolId !== options.schoolId) continue;
        const dateMatch = typeof rec.date === 'string' ? rec.date.trim().match(/^(\d{4}-\d{2}-\d{2})/) : null;
        if (!dateMatch) continue;
        const dateIso = dateMatch[1];
        if (!dateIso.startsWith(`${normalizedMonthKey}-`)) continue;
        if (options?.excludedDates?.has(dateIso)) continue;
        const effectiveShift = rec.appliedShiftStartTime ?? options?.shiftStartTime;
        const effectiveGrace = rec.appliedGraceMinutes ?? options?.graceMinutes;
        if (!isAttendanceRecordLate(rec, effectiveShift, effectiveGrace)) continue;
        const evalRes = rec.checkInTime ? evaluateCheckInLateness(rec.checkInTime, effectiveShift, effectiveGrace) : null;
        const resolvedLateMinutes = typeof rec.lateMinutes === 'number' && Number.isFinite(rec.lateMinutes) ? Math.max(0, Math.round(rec.lateMinutes)) : evalRes?.lateMinutes ?? 0;
        byDate.set(dateIso, {
            date: dateIso,
            checkInTime: rec.checkInTime ? normalizeShiftStartTime(rec.checkInTime) : undefined,
            lateMinutes: resolvedLateMinutes,
            manualOverride: rec.manualOverride,
            remarks: rec.remarks || undefined
        });
    }
    const lateDates = Array.from(byDate.keys()).sort((a, b)=>a.localeCompare(b));
    const lateDetails = lateDates.map((d)=>byDate.get(d));
    const conversion = computeLateToAbsentConversion(lateDates.length);
    return {
        staffId,
        monthKey: normalizedMonthKey,
        lateDates,
        lateDetails,
        ...conversion
    };
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/lib/fee-voucher-utils.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "buildBulkClassVoucherPreview",
    ()=>buildBulkClassVoucherPreview,
    "getBillingMonthDefaultDates",
    ()=>getBillingMonthDefaultDates,
    "getDefaultBulkBillingMonth",
    ()=>getDefaultBulkBillingMonth,
    "isActiveStudentForBilling",
    ()=>isActiveStudentForBilling,
    "isSlipForStudent",
    ()=>isSlipForStudent,
    "isSlipInBillingMonth",
    ()=>isSlipInBillingMonth,
    "mergeVoucherExtraCharges",
    ()=>mergeVoucherExtraCharges,
    "normalizeBillingMonthKey",
    ()=>normalizeBillingMonthKey,
    "parseBillingMonthParts",
    ()=>parseBillingMonthParts
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/types.ts [app-client] (ecmascript)");
;
const SHORT_MONTH_MAP = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PAYROLL_MONTH_NAMES"].reduce(_c = (acc, name, idx)=>{
    acc[name.toLowerCase()] = idx;
    acc[name.slice(0, 3).toLowerCase()] = idx;
    return acc;
}, {});
_c1 = SHORT_MONTH_MAP;
function pad2(n) {
    return String(n).padStart(2, '0');
}
function parseBillingMonthParts(value) {
    if (typeof value !== 'string') return null;
    const cleaned = value.trim().replace(/\s+/g, ' ');
    if (!cleaned) return null;
    // Format: "YYYY-MM" (optionally with trailing day/text)
    const isoMatch = cleaned.match(/^(\d{4})-(\d{1,2})(?:-\d{1,2})?$/);
    if (isoMatch) {
        const year = parseInt(isoMatch[1], 10);
        const month1 = parseInt(isoMatch[2], 10);
        if (year >= 2000 && year <= 2100 && month1 >= 1 && month1 <= 12) {
            const monthIndex = month1 - 1;
            const monthName = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PAYROLL_MONTH_NAMES"][monthIndex];
            return {
                monthName,
                monthIndex,
                year,
                canonicalLabel: `${monthName} ${year}`,
                key: `${year}-${pad2(month1)}`
            };
        }
    }
    // Format: "January 2027", "Jan-2027", "Dec 2026"
    const textMatch = cleaned.match(/^([A-Za-z]+)[\s,/-]+(\d{4})$/);
    if (textMatch) {
        const monthIndex = SHORT_MONTH_MAP[textMatch[1].toLowerCase()];
        const year = parseInt(textMatch[2], 10);
        if (monthIndex !== undefined && year >= 2000 && year <= 2100) {
            const monthName = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PAYROLL_MONTH_NAMES"][monthIndex];
            return {
                monthName,
                monthIndex,
                year,
                canonicalLabel: `${monthName} ${year}`,
                key: `${year}-${pad2(monthIndex + 1)}`
            };
        }
    }
    return null;
}
function normalizeBillingMonthKey(value) {
    const parsed = parseBillingMonthParts(value);
    if (parsed) return parsed.key;
    return (value ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
}
function isSlipInBillingMonth(slip, targetBillingMonth) {
    const targetKey = normalizeBillingMonthKey(targetBillingMonth);
    if (!targetKey) return false;
    return normalizeBillingMonthKey(slip.billingMonth) === targetKey;
}
function isSlipForStudent(slip, student) {
    if (slip.studentId && student.id) {
        return slip.studentId === student.id;
    }
    const slipRoll = (slip.rollNumber ?? '').trim().toLowerCase();
    const studentRoll = (student.admissionNo ?? '').trim().toLowerCase();
    return Boolean(slipRoll && studentRoll && slipRoll === studentRoll);
}
function isActiveStudentForBilling(student) {
    return !student.status || student.status === 'Active';
}
function getDefaultBulkBillingMonth(preferredMonth) {
    const preferred = parseBillingMonthParts(preferredMonth);
    if (preferred) {
        return {
            month: preferred.monthName,
            year: String(preferred.year),
            canonicalLabel: preferred.canonicalLabel
        };
    }
    const now = new Date();
    const month = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PAYROLL_MONTH_NAMES"][now.getMonth()] ?? 'December';
    const year = String(now.getFullYear());
    return {
        month,
        year,
        canonicalLabel: `${month} ${year}`
    };
}
function getBillingMonthDefaultDates(billingMonth, graceDay = 10) {
    const parsed = parseBillingMonthParts(billingMonth);
    const now = new Date();
    const year = parsed?.year ?? now.getFullYear();
    const monthIndex = parsed?.monthIndex ?? now.getMonth();
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const safeGrace = Math.min(daysInMonth, Math.max(1, Math.round(Number(graceDay) || 10)));
    const mm = pad2(monthIndex + 1);
    return {
        issueDate: `${year}-${mm}-01`,
        dueDate: `${year}-${mm}-${pad2(safeGrace)}`
    };
}
function mergeVoucherExtraCharges(existing, incoming, idPrefix = 'chg') {
    const existingNorm = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeExtraCharges"])(existing);
    const incomingNorm = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeExtraCharges"])(incoming);
    if (incomingNorm.length === 0) {
        return {
            merged: existingNorm,
            changed: false
        };
    }
    const merged = existingNorm.map((item)=>({
            ...item
        }));
    const indexByKey = new Map();
    merged.forEach((item, idx)=>{
        const key = item.label.trim().replace(/\s+/g, ' ').toLowerCase();
        if (!indexByKey.has(key)) {
            indexByKey.set(key, idx);
        }
    });
    let changed = false;
    incomingNorm.forEach((inc, idx)=>{
        const cleanLabel = inc.label.trim().replace(/\s+/g, ' ');
        const key = cleanLabel.toLowerCase();
        const existingIdx = indexByKey.get(key);
        if (existingIdx !== undefined) {
            const current = merged[existingIdx];
            if (current.amount !== inc.amount || current.label !== cleanLabel) {
                merged[existingIdx] = {
                    ...current,
                    label: cleanLabel,
                    amount: inc.amount
                };
                changed = true;
            }
        } else {
            const slug = key.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'item';
            merged.push({
                id: `${idPrefix}-${idx}-${slug}`,
                label: cleanLabel,
                amount: inc.amount
            });
            indexByKey.set(key, merged.length - 1);
            changed = true;
        }
    });
    return {
        merged,
        changed
    };
}
function buildBulkClassVoucherPreview(params) {
    const { schoolId, className, section, billingMonth, students, feeSlips, extraCharges = [], lateFeeAmount = 0, includePaidForMonth = false } = params;
    const parsedTarget = parseBillingMonthParts(billingMonth);
    const canonicalMonth = parsedTarget?.canonicalLabel ?? billingMonth.trim();
    const billingMonthKey = normalizeBillingMonthKey(canonicalMonth);
    const canonicalClass = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(className);
    const isAllSections = (section ?? '').trim().toLowerCase() === 'all' || !section.trim();
    const sectionLower = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeSectionName"])(section).toLowerCase();
    // Strictly active students in the target campus, class & optional section (deduplicated by id)
    const seenStudentIds = new Set();
    const matchedStudents = [];
    for (const stu of students){
        if (stu.schoolId !== schoolId) continue;
        if (!isActiveStudentForBilling(stu)) continue;
        if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(stu.className) !== canonicalClass) continue;
        if (!isAllSections && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeSectionName"])(stu.section).toLowerCase() !== sectionLower) {
            continue;
        }
        if (seenStudentIds.has(stu.id)) continue;
        seenStudentIds.add(stu.id);
        matchedStudents.push(stu);
    }
    matchedStudents.sort((a, b)=>a.name.localeCompare(b.name));
    // Pre-filter strictly to target campus + exact billing month/year (zero old history!)
    const monthScopedSlips = feeSlips.filter((s)=>s.schoolId === schoolId && isSlipInBillingMonth(s, canonicalMonth));
    const extraPerStudent = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getExtraChargesTotal"])(extraCharges);
    void lateFeeAmount; // Late fee is shown separately for payments after due date — never pre-added to base total
    const newToPrepareStudents = [];
    const existingUnpaidVouchers = [];
    const paidThisMonthVouchers = [];
    const seenSlipIds = new Set();
    let estimatedNewTotal = 0;
    for (const stu of matchedStudents){
        // Find existing voucher(s) strictly for this student & exact month/year
        const matchingSlips = monthScopedSlips.filter((s)=>isSlipForStudent(s, stu));
        // Prefer an existing Unpaid/Partial slip if legacy duplicates exist, else first Paid slip
        const existingSlip = matchingSlips.find((s)=>s.status !== 'PAID') ?? matchingSlips[0] ?? null;
        if (!existingSlip) {
            newToPrepareStudents.push(stu);
            const tuition = stu.monthlyFee > 0 ? Math.round(stu.monthlyFee) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getDefaultStudentMonthlyFee"])(stu.className);
            // Normal payable within due date (tuition + extra charges only; late fee is NOT pre-added)
            estimatedNewTotal += tuition + extraPerStudent;
            continue;
        }
        if (seenSlipIds.has(existingSlip.id)) continue;
        seenSlipIds.add(existingSlip.id);
        const totals = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["calculateFeeSlipTotals"])(existingSlip);
        const isPaid = existingSlip.status === 'PAID' || totals.netPayable > 0 && totals.balanceDue <= 0;
        if (isPaid) {
            paidThisMonthVouchers.push(existingSlip);
        } else {
            existingUnpaidVouchers.push(existingSlip);
        }
    }
    const toPrintExistingVouchers = includePaidForMonth ? [
        ...existingUnpaidVouchers,
        ...paidThisMonthVouchers
    ] : [
        ...existingUnpaidVouchers
    ];
    const existingPrintTotal = toPrintExistingVouchers.reduce((sum, s)=>{
        if (s.status === 'PAID') {
            return sum + (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["calculateFeeSlipTotals"])(s).netPayable;
        }
        const { merged } = mergeVoucherExtraCharges(s.extraCharges, extraCharges, `prev-${s.id}`);
        return sum + (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["calculateFeeSlipTotals"])({
            ...s,
            extraCharges: merged
        }).netPayable;
    }, 0);
    const newCount = newToPrepareStudents.length;
    const existingUnpaidCount = existingUnpaidVouchers.length;
    const paidThisMonthCount = paidThisMonthVouchers.length;
    const skippedPaidCount = includePaidForMonth ? 0 : paidThisMonthCount;
    const totalToPrint = newCount + toPrintExistingVouchers.length;
    return {
        billingMonth: canonicalMonth,
        billingMonthKey,
        className: canonicalClass,
        section: isAllSections ? 'ALL' : (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeSectionName"])(section),
        totalActiveStudents: matchedStudents.length,
        newToPrepareStudents,
        newCount,
        existingUnpaidVouchers,
        existingUnpaidCount,
        paidThisMonthVouchers,
        paidThisMonthCount,
        skippedPaidCount,
        toPrintExistingVouchers,
        totalToPrint,
        estimatedNewTotal,
        estimatedPrintTotal: existingPrintTotal + estimatedNewTotal,
        hasOnlyPaidRemaining: newCount === 0 && existingUnpaidCount === 0 && paidThisMonthCount > 0 && !includePaidForMonth
    };
}
var _c, _c1;
__turbopack_context__.k.register(_c, "SHORT_MONTH_MAP$PAYROLL_MONTH_NAMES.reduce");
__turbopack_context__.k.register(_c1, "SHORT_MONTH_MAP");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/lib/geofence-utils.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "DEFAULT_GEOFENCE_RADIUS_METERS",
    ()=>DEFAULT_GEOFENCE_RADIUS_METERS,
    "DEFAULT_MAX_ACCURACY_METERS",
    ()=>DEFAULT_MAX_ACCURACY_METERS,
    "MAX_ACCURACY_METERS",
    ()=>MAX_ACCURACY_METERS,
    "MAX_GEOFENCE_RADIUS_METERS",
    ()=>MAX_GEOFENCE_RADIUS_METERS,
    "MIN_ACCURACY_METERS",
    ()=>MIN_ACCURACY_METERS,
    "MIN_GEOFENCE_RADIUS_METERS",
    ()=>MIN_GEOFENCE_RADIUS_METERS,
    "clampGeofenceRadius",
    ()=>clampGeofenceRadius,
    "clampMaxAccuracyMeters",
    ()=>clampMaxAccuracyMeters,
    "computeDistanceMeters",
    ()=>computeDistanceMeters,
    "formatGeolocationErrorMessage",
    ()=>formatGeolocationErrorMessage,
    "isGeofenceConfigured",
    ()=>isGeofenceConfigured,
    "isValidCoordinatePair",
    ()=>isValidCoordinatePair,
    "normalizeAttendanceGeofence",
    ()=>normalizeAttendanceGeofence,
    "verifyCampusGeofence",
    ()=>verifyCampusGeofence
]);
const DEFAULT_GEOFENCE_RADIUS_METERS = 100;
const MIN_GEOFENCE_RADIUS_METERS = 25;
const MAX_GEOFENCE_RADIUS_METERS = 500;
const DEFAULT_MAX_ACCURACY_METERS = 150;
const MIN_ACCURACY_METERS = 20;
const MAX_ACCURACY_METERS = 500;
const EARTH_RADIUS_METERS = 6371000;
function toRadians(deg) {
    return deg * Math.PI / 180;
}
function isValidCoordinatePair(lat, lng) {
    const latNum = Number(lat);
    const lngNum = Number(lng);
    if (!Number.isFinite(latNum) || !Number.isFinite(lngNum)) return false;
    if (latNum < -90 || latNum > 90) return false;
    if (lngNum < -180 || lngNum > 180) return false;
    // Treat (0, 0) as unset/invalid default placeholder
    if (latNum === 0 && lngNum === 0) return false;
    return true;
}
function clampGeofenceRadius(value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return DEFAULT_GEOFENCE_RADIUS_METERS;
    return Math.min(MAX_GEOFENCE_RADIUS_METERS, Math.max(MIN_GEOFENCE_RADIUS_METERS, Math.round(num)));
}
function clampMaxAccuracyMeters(value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return DEFAULT_MAX_ACCURACY_METERS;
    return Math.min(MAX_ACCURACY_METERS, Math.max(MIN_ACCURACY_METERS, Math.round(num)));
}
function normalizeAttendanceGeofence(raw) {
    if (!raw || typeof raw !== 'object') return undefined;
    const hasCoords = isValidCoordinatePair(raw.latitude, raw.longitude);
    const latitude = hasCoords ? Number(Number(raw.latitude).toFixed(6)) : 0;
    const longitude = hasCoords ? Number(Number(raw.longitude).toFixed(6)) : 0;
    const radiusMeters = clampGeofenceRadius(raw.radiusMeters);
    const maxAccuracyMeters = clampMaxAccuracyMeters(raw.maxAccuracyMeters);
    const label = typeof raw.label === 'string' && raw.label.trim() ? raw.label.trim() : undefined;
    const updatedAt = typeof raw.updatedAt === 'string' && raw.updatedAt.trim() ? raw.updatedAt.trim() : undefined;
    return {
        enabled: Boolean(raw.enabled),
        latitude,
        longitude,
        radiusMeters,
        maxAccuracyMeters,
        ...label ? {
            label
        } : {},
        ...updatedAt ? {
            updatedAt
        } : {}
    };
}
function isGeofenceConfigured(geofence) {
    if (!geofence) return false;
    if (!isValidCoordinatePair(geofence.latitude, geofence.longitude)) return false;
    const radius = Number(geofence.radiusMeters);
    return Number.isFinite(radius) && radius > 0;
}
function computeDistanceMeters(lat1, lng1, lat2, lng2) {
    if (!Number.isFinite(lat1) || !Number.isFinite(lng1) || !Number.isFinite(lat2) || !Number.isFinite(lng2)) {
        return Number.POSITIVE_INFINITY;
    }
    const dLat = toRadians(lat2 - lat1);
    const dLng = toRadians(lng2 - lng1);
    const rLat1 = toRadians(lat1);
    const rLat2 = toRadians(lat2);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(rLat1) * Math.cos(rLat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const clampedA = Math.min(1, Math.max(0, a));
    const c = 2 * Math.atan2(Math.sqrt(clampedA), Math.sqrt(1 - clampedA));
    const meters = EARTH_RADIUS_METERS * c;
    return Number.isFinite(meters) ? Math.max(0, Math.round(meters)) : Number.POSITIVE_INFINITY;
}
function verifyCampusGeofence(userLat, userLng, accuracyMeters, geofence) {
    if (!geofence || !isGeofenceConfigured(geofence)) {
        return {
            allowed: false,
            distanceMeters: 0,
            reason: 'UNCONFIGURED',
            message: 'Campus GPS location is not configured yet. Ask your School Admin to set campus coordinates.'
        };
    }
    if (!geofence.enabled) {
        return {
            allowed: false,
            distanceMeters: 0,
            reason: 'DISABLED',
            message: 'Mobile GPS attendance is currently disabled for this campus.'
        };
    }
    if (!isValidCoordinatePair(userLat, userLng)) {
        return {
            allowed: false,
            distanceMeters: 0,
            reason: 'LOW_ACCURACY',
            message: 'Could not read valid GPS coordinates. Please retry outdoors with location enabled.'
        };
    }
    const radiusMeters = clampGeofenceRadius(geofence.radiusMeters);
    const maxAccuracy = clampMaxAccuracyMeters(geofence.maxAccuracyMeters);
    const distanceMeters = computeDistanceMeters(userLat, userLng, Number(geofence.latitude), Number(geofence.longitude));
    const acc = Number(accuracyMeters);
    if (Number.isFinite(acc) && acc > maxAccuracy) {
        return {
            allowed: false,
            distanceMeters,
            reason: 'LOW_ACCURACY',
            message: `GPS signal too weak (±${Math.round(acc)}m accuracy, max allowed ±${maxAccuracy}m) — retry outdoors.`
        };
    }
    if (!Number.isFinite(distanceMeters) || distanceMeters > radiusMeters) {
        const shownDistance = Number.isFinite(distanceMeters) ? `${distanceMeters}m` : 'unknown distance';
        return {
            allowed: false,
            distanceMeters: Number.isFinite(distanceMeters) ? distanceMeters : 0,
            reason: 'OUTSIDE_RADIUS',
            message: `Outside campus radius — ${shownDistance} away (Allowed: ${radiusMeters}m).`
        };
    }
    return {
        allowed: true,
        distanceMeters,
        message: `Verified on campus (${distanceMeters}m from center, within ${radiusMeters}m radius).`
    };
}
function formatGeolocationErrorMessage(error) {
    if (!error) {
        return 'Unable to access device location. Please check browser permissions and retry.';
    }
    switch(error.code){
        case 1:
            return 'Location permission denied. Allow location access in your browser settings and retry.';
        case 2:
            return 'GPS position unavailable. Move outdoors or enable high-accuracy location and retry.';
        case 3:
            return 'GPS request timed out. Move to an open area with better signal and retry.';
        default:
            return error.message || 'Unable to fetch device location. Please retry.';
    }
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/lib/homework-access.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "TEACHER_NO_CLASSES_MESSAGE",
    ()=>TEACHER_NO_CLASSES_MESSAGE,
    "canAssignHomeworkToClass",
    ()=>canAssignHomeworkToClass,
    "isHomeworkInUserScope",
    ()=>isHomeworkInUserScope,
    "resolveAssignableClassesForHomework",
    ()=>resolveAssignableClassesForHomework,
    "resolveAssignableSubjectsForHomework",
    ()=>resolveAssignableSubjectsForHomework,
    "resolveScopedTeacherRecord",
    ()=>resolveScopedTeacherRecord,
    "resolveTeacherAssignedSections",
    ()=>resolveTeacherAssignedSections
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/types.ts [app-client] (ecmascript)");
;
const TEACHER_NO_CLASSES_MESSAGE = 'No classes assigned to your account yet. Contact your Principal or Admin.';
function getCampusCanonicalClasses(campusClasses) {
    const source = Array.isArray(campusClasses) && campusClasses.length > 0 ? campusClasses : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ALL_CLASS_OPTIONS"];
    const normalized = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeAssignedClasses"])([
        ...source
    ]);
    return normalized.length > 0 ? normalized : [
        ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ALL_CLASS_OPTIONS"]
    ];
}
function toStringArray(value) {
    if (!Array.isArray(value)) return [];
    return value.filter((item)=>typeof item === 'string' && item.trim().length > 0);
}
function extractTeacherAssignedClasses(staff) {
    const ext = staff;
    const collected = [
        ...toStringArray(ext.assignedClasses),
        ...toStringArray(ext.assignedClassIds),
        ...toStringArray(ext.classIds),
        ...toStringArray(ext.classes)
    ];
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeAssignedClasses"])(collected);
}
function resolveScopedTeacherRecord(input) {
    const { schoolId, staffMember, staffMembers, currentUser } = input;
    if (!schoolId) return null;
    if (staffMember && staffMember.schoolId === schoolId) {
        return staffMember;
    }
    if (!staffMembers || staffMembers.length === 0) {
        return null;
    }
    const campusStaff = staffMembers.filter((s)=>s.schoolId === schoolId);
    if (campusStaff.length === 0) return null;
    if (currentUser?.staffId) {
        const byId = campusStaff.find((s)=>s.id === currentUser.staffId);
        if (byId) return byId;
    }
    const emailLower = (currentUser?.email ?? '').trim().toLowerCase();
    if (emailLower) {
        const byEmail = campusStaff.find((s)=>s.email.trim().toLowerCase() === emailLower);
        if (byEmail) return byEmail;
    }
    const nameLower = (currentUser?.name ?? '').trim().toLowerCase();
    if (nameLower) {
        const byName = campusStaff.find((s)=>s.name.trim().toLowerCase() === nameLower);
        if (byName) return byName;
    }
    return null;
}
function resolveAssignableClassesForHomework(input) {
    const { role, schoolId, campusClasses } = input;
    if (!schoolId) return [];
    const activeCampusClasses = getCampusCanonicalClasses(campusClasses);
    if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isAdminRole"])(role)) {
        return activeCampusClasses;
    }
    if (role === 'TEACHER') {
        const teacherRecord = resolveScopedTeacherRecord({
            schoolId,
            staffMember: input.staffMember,
            staffMembers: input.staffMembers,
            currentUser: input.currentUser
        });
        if (!teacherRecord) return [];
        const assigned = extractTeacherAssignedClasses(teacherRecord);
        if (assigned.length === 0) return [];
        const campusClassSet = new Set(activeCampusClasses);
        return assigned.filter((cls)=>campusClassSet.has(cls));
    }
    return [];
}
function resolveTeacherAssignedSections(role, schoolId, staffMember) {
    if (role !== 'TEACHER' || !schoolId || !staffMember) return [];
    if (staffMember.schoolId !== schoolId) return [];
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeAssignedSections"])(staffMember.assignedSections);
}
function canAssignHomeworkToClass(role, classId, allowedClassIds) {
    if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isAdminRole"])(role) && role !== 'TEACHER') return false;
    if (typeof classId !== 'string' || !classId.trim()) return false;
    if (!Array.isArray(allowedClassIds) || allowedClassIds.length === 0) return false;
    const normalizedTarget = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(classId);
    const allowedSet = new Set(allowedClassIds.filter((c)=>typeof c === 'string' && c.trim().length > 0).map((c)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(c)));
    return allowedSet.has(normalizedTarget);
}
function isHomeworkInUserScope(hw, role, schoolId, allowedClassIds, teacherAssignedSections) {
    if (hw.schoolId !== schoolId) return false;
    if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isAdminRole"])(role)) return true;
    if (role !== 'TEACHER') return false;
    if (!canAssignHomeworkToClass(role, hw.className, allowedClassIds)) return false;
    if (teacherAssignedSections.length > 0) {
        const hwSecLower = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeSectionName"])(hw.section).toLowerCase();
        return teacherAssignedSections.some((sec)=>sec.toLowerCase() === hwSecLower);
    }
    return true;
}
function resolveAssignableSubjectsForHomework(input) {
    const { role, schoolId, className, staffMember, availableSubjects } = input;
    const fallbackSubjects = availableSubjects.length > 0 ? [
        ...availableSubjects
    ] : [
        ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_SUBJECTS"]
    ];
    if (role !== 'TEACHER' || !staffMember || staffMember.schoolId !== schoolId) {
        return {
            subjects: fallbackSubjects,
            isRestrictedToTeacherSubjects: false
        };
    }
    const ext = staffMember;
    const collected = [];
    if (Array.isArray(ext.subjectAssignments) && className.trim()) {
        const targetClass = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(className);
        for (const entry of ext.subjectAssignments){
            if (!entry || typeof entry !== 'object') continue;
            const record = entry;
            const entryClassRaw = typeof record.className === 'string' ? record.className : typeof record.classId === 'string' ? record.classId : '';
            if (!entryClassRaw || (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(entryClassRaw) !== targetClass) continue;
            if (typeof record.subject === 'string' && record.subject.trim()) {
                collected.push(record.subject.trim());
            }
            collected.push(...toStringArray(record.subjects));
        }
    }
    if (collected.length === 0) {
        collected.push(...toStringArray(ext.assignedSubjects));
    }
    if (collected.length === 0) {
        return {
            subjects: fallbackSubjects,
            isRestrictedToTeacherSubjects: false
        };
    }
    const seen = new Set();
    const deduped = [];
    for (const subj of collected){
        const trimmed = subj.trim();
        const key = trimmed.toLowerCase();
        if (!trimmed || seen.has(key)) continue;
        seen.add(key);
        deduped.push(trimmed);
    }
    return deduped.length > 0 ? {
        subjects: deduped,
        isRestrictedToTeacherSubjects: true
    } : {
        subjects: fallbackSubjects,
        isRestrictedToTeacherSubjects: false
    };
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/lib/mock-data.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "INITIAL_AUTH_ACCOUNTS",
    ()=>INITIAL_AUTH_ACCOUNTS,
    "INITIAL_CALENDAR_EVENTS",
    ()=>INITIAL_CALENDAR_EVENTS,
    "INITIAL_CUSTOM_SUBJECTS_BY_SCHOOL",
    ()=>INITIAL_CUSTOM_SUBJECTS_BY_SCHOOL,
    "INITIAL_DRIVERS",
    ()=>INITIAL_DRIVERS,
    "INITIAL_EMPLOYEE_ATTENDANCE",
    ()=>INITIAL_EMPLOYEE_ATTENDANCE,
    "INITIAL_EXAM_MARKS",
    ()=>INITIAL_EXAM_MARKS,
    "INITIAL_FEE_SLIPS",
    ()=>INITIAL_FEE_SLIPS,
    "INITIAL_HOMEWORK_ITEMS",
    ()=>INITIAL_HOMEWORK_ITEMS,
    "INITIAL_LEAVE_REQUESTS",
    ()=>INITIAL_LEAVE_REQUESTS,
    "INITIAL_LESSON_PLANS",
    ()=>INITIAL_LESSON_PLANS,
    "INITIAL_LINKED_CHILDREN",
    ()=>INITIAL_LINKED_CHILDREN,
    "INITIAL_SCHOOLS",
    ()=>INITIAL_SCHOOLS,
    "INITIAL_STAFF_MEMBERS",
    ()=>INITIAL_STAFF_MEMBERS,
    "INITIAL_STUDENTS",
    ()=>INITIAL_STUDENTS,
    "INITIAL_STUDENT_ATTENDANCE",
    ()=>INITIAL_STUDENT_ATTENDANCE,
    "INITIAL_TENANT_PAYMENTS",
    ()=>INITIAL_TENANT_PAYMENTS,
    "MOCK_CHILD_HOMEWORK",
    ()=>MOCK_CHILD_HOMEWORK,
    "MOCK_LEAVE_QUEUE",
    ()=>MOCK_LEAVE_QUEUE,
    "MOCK_TEACHER_SCHEDULE",
    ()=>MOCK_TEACHER_SCHEDULE,
    "MOCK_UPCOMING_EVENTS",
    ()=>MOCK_UPCOMING_EVENTS
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/types.ts [app-client] (ecmascript)");
;
const now = Date.now();
const DAY_MS = 24 * 60 * 60 * 1000;
const TODAY = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(0);
const YESTERDAY = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-1);
const TWO_DAYS_AGO = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-2);
const TOMORROW = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(1);
const IN_THREE_DAYS = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(3);
const IN_FIVE_DAYS = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(5);
const INITIAL_SCHOOLS = [
    {
        id: 'sch-al-huda-main',
        name: 'Al-Huda International School',
        code: 'al-huda-khi',
        city: 'Karachi',
        parentSchoolId: null,
        adminName: 'Dr. Ayesha Siddiqui',
        adminEmail: 'admin@alhuda.edu.pk',
        phone: '+92 21 3584 2190',
        trialStartsAt: new Date(now - 90 * DAY_MS).toISOString(),
        trialEndsAt: new Date(now - 83 * DAY_MS).toISOString(),
        subscriptionStatus: 'active',
        planId: 'enterprise',
        planName: 'Premium Multi-Branch',
        billingCycle: 'monthly',
        isActive: true,
        stats: {
            studentsCount: 1480,
            staffCount: 112,
            classesCount: 48
        }
    },
    {
        id: 'sch-al-huda-korangi',
        name: 'Korangi Campus',
        code: 'al-huda-korangi',
        city: 'Karachi',
        parentSchoolId: 'sch-al-huda-main',
        adminName: 'Kamran Qureshi',
        adminEmail: 'korangi@alhuda.edu.pk',
        phone: '+92 21 3506 4412',
        trialStartsAt: new Date(now - 75 * DAY_MS).toISOString(),
        trialEndsAt: new Date(now - 68 * DAY_MS).toISOString(),
        subscriptionStatus: 'active',
        planId: 'enterprise',
        planName: 'Premium Multi-Branch',
        billingCycle: 'monthly',
        isActive: true,
        stats: {
            studentsCount: 640,
            staffCount: 46,
            classesCount: 22
        }
    },
    {
        id: 'sch-al-huda-gulshan',
        name: 'Gulshan Campus',
        code: 'al-huda-gulshan',
        city: 'Karachi',
        parentSchoolId: 'sch-al-huda-main',
        adminName: 'Nadia Hussain',
        adminEmail: 'gulshan@alhuda.edu.pk',
        phone: '+92 21 3498 8821',
        trialStartsAt: new Date(now - 60 * DAY_MS).toISOString(),
        trialEndsAt: new Date(now - 53 * DAY_MS).toISOString(),
        subscriptionStatus: 'active',
        planId: 'enterprise',
        planName: 'Premium Multi-Branch',
        billingCycle: 'monthly',
        isActive: true,
        stats: {
            studentsCount: 520,
            staffCount: 38,
            classesCount: 18
        }
    },
    {
        id: 'sch-crescent-main',
        name: 'Crescent Grammar Academy',
        code: 'crescent-lhr',
        city: 'Lahore',
        parentSchoolId: null,
        adminName: 'Imran Shahzad',
        adminEmail: 'admin@crescent.edu.pk',
        phone: '+92 42 3576 9034',
        trialStartsAt: new Date(now - 2 * DAY_MS).toISOString(),
        trialEndsAt: new Date(now + 5 * DAY_MS).toISOString(),
        subscriptionStatus: 'trial',
        planId: 'growth',
        planName: 'Growth Campus',
        isActive: true,
        stats: {
            studentsCount: 410,
            staffCount: 34,
            classesCount: 16
        }
    }
];
const INITIAL_TENANT_PAYMENTS = [
    {
        id: 'pay-alhuda-1',
        schoolId: 'sch-al-huda-main',
        paidDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-32),
        periodLabel: 'Nov 2026 – Dec 2026',
        amount: 75000,
        method: 'Bank Transfer',
        referenceNo: 'HBL-2026-90421',
        notes: 'Monthly enterprise multi-branch settlement',
        status: 'Paid'
    },
    {
        id: 'pay-alhuda-2',
        schoolId: 'sch-al-huda-main',
        paidDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-2),
        periodLabel: 'Dec 2026 – Jan 2027',
        amount: 75000,
        method: 'Bank Transfer',
        referenceNo: 'HBL-2026-99104',
        notes: 'Auto-reconciled campus renewal invoice',
        status: 'Paid'
    },
    {
        id: 'pay-korangi-1',
        schoolId: 'sch-al-huda-korangi',
        paidDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-5),
        periodLabel: 'Dec 2026 – Jan 2027',
        amount: 75000,
        method: 'Card / Online',
        referenceNo: 'VISA-88412',
        notes: 'Branch seat & module license renewal',
        status: 'Paid'
    },
    {
        id: 'pay-gulshan-1',
        schoolId: 'sch-al-huda-gulshan',
        paidDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-7),
        periodLabel: 'Dec 2026 – Jan 2027',
        amount: 75000,
        method: 'Bank Transfer',
        referenceNo: 'MEEZAN-44109',
        notes: 'Gulshan campus monthly renewal',
        status: 'Paid'
    }
];
const INITIAL_AUTH_ACCOUNTS = [
    {
        id: 'usr-super-admin',
        name: 'Salman Farooq',
        email: 'superadmin@identity.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        role: 'SUPER_ADMIN',
        schoolId: null,
        isDemoMaster: true,
        demoLabel: 'Super Admin',
        demoDescription: 'Platform-wide governance, schools, branches, trials & billing',
        featuredOnLogin: true
    },
    {
        id: 'usr-alhuda-main-admin',
        name: 'Dr. Ayesha Siddiqui',
        email: 'admin@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        role: 'SCHOOL_ADMIN',
        schoolId: 'sch-al-huda-main',
        demoLabel: 'Principal / Main School Admin',
        demoDescription: 'Al-Huda International School (Level 1 · Principal / School Owner)',
        featuredOnLogin: true
    },
    {
        id: 'usr-alhuda-korangi-admin',
        name: 'Kamran Qureshi',
        email: 'korangi@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        role: 'SCHOOL_ADMIN',
        schoolId: 'sch-al-huda-korangi',
        demoLabel: 'Branch Principal / Admin',
        demoDescription: 'Korangi Campus (Level 2 Branch · Sub-branches disabled)',
        featuredOnLogin: true
    },
    {
        id: 'usr-crescent-trial-admin',
        name: 'Imran Shahzad',
        email: 'admin@crescent.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        role: 'SCHOOL_ADMIN',
        schoolId: 'sch-crescent-main',
        demoLabel: 'Trial School Principal',
        demoDescription: 'Crescent Grammar Academy (Active 7-day trial countdown)',
        featuredOnLogin: true
    },
    {
        id: 'usr-alhuda-teacher',
        name: 'Bilal Mahmood',
        email: 'teacher@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        role: 'TEACHER',
        schoolId: 'sch-al-huda-main',
        demoLabel: 'Teacher',
        demoDescription: 'Al-Huda International School (Roll call, marks, homework, plans)',
        featuredOnLogin: true
    },
    {
        id: 'usr-stf-noman',
        name: 'Noman Siddiqui',
        email: 'noman.siddiqui@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        role: 'STAFF_ADMIN',
        schoolId: 'sch-al-huda-korangi',
        demoLabel: 'Admin Staff · Noman Siddiqui',
        demoDescription: 'Korangi Campus (Office Admin · No Fee / Salary Access)',
        featuredOnLogin: true
    },
    {
        id: 'usr-alhuda-gulshan-admin',
        name: 'Nadia Hussain',
        email: 'gulshan@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        role: 'SCHOOL_ADMIN',
        schoolId: 'sch-al-huda-gulshan',
        demoLabel: 'Branch Admin (Gulshan)',
        demoDescription: 'Gulshan Campus (Level 2 Branch)',
        featuredOnLogin: false
    },
    // Individual pre-seeded Student Portal accounts
    {
        id: 'usr-stu-zainab',
        name: 'Zainab Tariq',
        email: 'zainab@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        role: 'STUDENT_PARENT',
        schoolId: 'sch-al-huda-main',
        studentId: 'child-zainab',
        demoLabel: 'Student · Zainab Tariq (Class 7 · A)',
        demoDescription: 'Al-Huda International School · Individual Student Portal',
        featuredOnLogin: true
    },
    {
        id: 'usr-stu-hamza',
        name: 'Hamza Tariq',
        email: 'hamza@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        role: 'STUDENT_PARENT',
        schoolId: 'sch-al-huda-korangi',
        studentId: 'child-hamza',
        demoLabel: 'Student · Hamza Tariq (Class 3 · B)',
        demoDescription: 'Korangi Campus · Individual Student Portal',
        featuredOnLogin: true
    },
    {
        id: 'usr-stu-amina',
        name: 'Amina Tariq',
        email: 'amina@crescent.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        role: 'STUDENT_PARENT',
        schoolId: 'sch-crescent-main',
        studentId: 'child-amina',
        demoLabel: 'Student · Amina Tariq (Class 9 · C)',
        demoDescription: 'Crescent Grammar Academy · Individual Student Portal',
        featuredOnLogin: true
    },
    {
        id: 'usr-stu-ahmed',
        name: 'Ahmed Raza',
        email: 'ahmed.raza@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        role: 'STUDENT_PARENT',
        schoolId: 'sch-al-huda-main',
        studentId: 'stu-ah-02',
        demoLabel: 'Student · Ahmed Raza (Class 7 · A)',
        demoDescription: 'Al-Huda International School · Individual Student Portal',
        featuredOnLogin: false
    },
    {
        id: 'usr-stu-maryam',
        name: 'Maryam Sohail',
        email: 'maryam.sohail@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        role: 'STUDENT_PARENT',
        schoolId: 'sch-al-huda-main',
        studentId: 'stu-ah-03',
        demoLabel: 'Student · Maryam Sohail (Class 7 · A)',
        demoDescription: 'Al-Huda International School · Individual Student Portal',
        featuredOnLogin: false
    },
    {
        id: 'usr-stu-omar',
        name: 'Omar Farooq',
        email: 'omar.farooq@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        role: 'STUDENT_PARENT',
        schoolId: 'sch-al-huda-main',
        studentId: 'stu-ah-04',
        demoLabel: 'Student · Omar Farooq (Class 7 · A)',
        demoDescription: 'Al-Huda International School · Individual Student Portal',
        featuredOnLogin: false
    },
    {
        id: 'usr-stu-ayesha',
        name: 'Ayesha Naveed',
        email: 'ayesha.naveed@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        role: 'STUDENT_PARENT',
        schoolId: 'sch-al-huda-main',
        studentId: 'stu-ah-05',
        demoLabel: 'Student · Ayesha Naveed (Class 7 · A)',
        demoDescription: 'Al-Huda International School · Individual Student Portal',
        featuredOnLogin: false
    },
    {
        id: 'usr-stu-saad',
        name: 'Saad Mansoor',
        email: 'saad.mansoor@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        role: 'STUDENT_PARENT',
        schoolId: 'sch-al-huda-main',
        studentId: 'stu-ah-06',
        demoLabel: 'Student · Saad Mansoor (Class 7 · B)',
        demoDescription: 'Al-Huda International School · Individual Student Portal',
        featuredOnLogin: false
    },
    {
        id: 'usr-stu-hira',
        name: 'Hira Siddiqui',
        email: 'hira.siddiqui@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        role: 'STUDENT_PARENT',
        schoolId: 'sch-al-huda-main',
        studentId: 'stu-ah-07',
        demoLabel: 'Student · Hira Siddiqui (Class 7 · B)',
        demoDescription: 'Al-Huda International School · Individual Student Portal',
        featuredOnLogin: false
    },
    {
        id: 'usr-stu-hassan',
        name: 'Hassan Shah',
        email: 'hassan.shah@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        role: 'STUDENT_PARENT',
        schoolId: 'sch-al-huda-main',
        studentId: 'stu-ah-08',
        demoLabel: 'Student · Hassan Shah (Class 9 · A)',
        demoDescription: 'Al-Huda International School · Individual Student Portal',
        featuredOnLogin: false
    },
    {
        id: 'usr-stu-fatima',
        name: 'Fatima Zafar',
        email: 'fatima.zafar@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        role: 'STUDENT_PARENT',
        schoolId: 'sch-al-huda-main',
        studentId: 'stu-ah-09',
        demoLabel: 'Student · Fatima Zafar (Class 9 · A)',
        demoDescription: 'Al-Huda International School · Individual Student Portal',
        featuredOnLogin: false
    },
    {
        id: 'usr-stu-eman',
        name: 'Eman Kashif',
        email: 'eman.kashif@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        role: 'STUDENT_PARENT',
        schoolId: 'sch-al-huda-korangi',
        studentId: 'stu-ak-02',
        demoLabel: 'Student · Eman Kashif (Class 3 · B)',
        demoDescription: 'Korangi Campus · Individual Student Portal',
        featuredOnLogin: false
    },
    {
        id: 'usr-stu-rayyan',
        name: 'Rayyan Qadir',
        email: 'rayyan.qadir@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        role: 'STUDENT_PARENT',
        schoolId: 'sch-al-huda-korangi',
        studentId: 'stu-ak-03',
        demoLabel: 'Student · Rayyan Qadir (Class 3 · B)',
        demoDescription: 'Korangi Campus · Individual Student Portal',
        featuredOnLogin: false
    },
    {
        id: 'usr-stu-laiba',
        name: 'Laiba Nasir',
        email: 'laiba.nasir@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        role: 'STUDENT_PARENT',
        schoolId: 'sch-al-huda-korangi',
        studentId: 'stu-ak-04',
        demoLabel: 'Student · Laiba Nasir (Class 7 · A)',
        demoDescription: 'Korangi Campus · Individual Student Portal',
        featuredOnLogin: false
    },
    {
        id: 'usr-stu-daniyal',
        name: 'Daniyal Baig',
        email: 'daniyal.baig@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        role: 'STUDENT_PARENT',
        schoolId: 'sch-al-huda-gulshan',
        studentId: 'stu-ag-01',
        demoLabel: 'Student · Daniyal Baig (Class 7 · A)',
        demoDescription: 'Gulshan Campus · Individual Student Portal',
        featuredOnLogin: false
    },
    {
        id: 'usr-stu-sanaullah',
        name: 'Sanaullah Khan',
        email: 'sanaullah.khan@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        role: 'STUDENT_PARENT',
        schoolId: 'sch-al-huda-gulshan',
        studentId: 'stu-ag-02',
        demoLabel: 'Student · Sanaullah Khan (Class 7 · A)',
        demoDescription: 'Gulshan Campus · Individual Student Portal',
        featuredOnLogin: false
    },
    {
        id: 'usr-stu-alishba',
        name: 'Alishba Tariq',
        email: 'alishba.tariq@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        role: 'STUDENT_PARENT',
        schoolId: 'sch-al-huda-gulshan',
        studentId: 'stu-ag-03',
        demoLabel: 'Student · Alishba Tariq (Class 7 · A)',
        demoDescription: 'Gulshan Campus · Individual Student Portal',
        featuredOnLogin: false
    },
    {
        id: 'usr-stu-zaid',
        name: 'Zaid Cheema',
        email: 'zaid.cheema@crescent.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        role: 'STUDENT_PARENT',
        schoolId: 'sch-crescent-main',
        studentId: 'stu-cg-02',
        demoLabel: 'Student · Zaid Cheema (Class 9 · C)',
        demoDescription: 'Crescent Grammar Academy · Individual Student Portal',
        featuredOnLogin: false
    },
    {
        id: 'usr-stu-noor',
        name: 'Noor Fatima',
        email: 'noor.fatima@crescent.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        role: 'STUDENT_PARENT',
        schoolId: 'sch-crescent-main',
        studentId: 'stu-cg-03',
        demoLabel: 'Student · Noor Fatima (Class 9 · C)',
        demoDescription: 'Crescent Grammar Academy · Individual Student Portal',
        featuredOnLogin: false
    },
    {
        id: 'usr-stu-ibrahim',
        name: 'Ibrahim Butt',
        email: 'ibrahim.butt@crescent.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        role: 'STUDENT_PARENT',
        schoolId: 'sch-crescent-main',
        studentId: 'stu-cg-04',
        demoLabel: 'Student · Ibrahim Butt (Class 9 · A)',
        demoDescription: 'Crescent Grammar Academy · Individual Student Portal',
        featuredOnLogin: false
    }
];
const INITIAL_LINKED_CHILDREN = [
    {
        id: 'child-zainab',
        fullName: 'Zainab Tariq',
        rollNumber: 'AH-2026-0814',
        grade: 'Class 7',
        section: 'Section A',
        schoolId: 'sch-al-huda-main',
        attendanceRate: 96.4,
        averageGrade: 'A+',
        pendingHomeworkCount: 2,
        upcomingExam: 'Mathematics Mid-Term · Dec 14',
        classTeacher: 'Bilal Mahmood'
    },
    {
        id: 'child-hamza',
        fullName: 'Hamza Tariq',
        rollNumber: 'AK-2026-0529',
        grade: 'Class 3',
        section: 'Section B',
        schoolId: 'sch-al-huda-korangi',
        attendanceRate: 92.8,
        averageGrade: 'A',
        pendingHomeworkCount: 3,
        upcomingExam: 'General Science Quiz · Dec 12',
        classTeacher: 'Sana Farhan'
    },
    {
        id: 'child-amina',
        fullName: 'Amina Tariq',
        rollNumber: 'CG-2026-0912',
        grade: 'Class 9',
        section: 'Section C',
        schoolId: 'sch-crescent-main',
        attendanceRate: 94.5,
        averageGrade: 'A-',
        pendingHomeworkCount: 1,
        upcomingExam: 'Physics Practical · Dec 16',
        classTeacher: 'Usman Raza'
    }
];
const MOCK_TEACHER_SCHEDULE = [
    {
        id: 'slot-1',
        time: '08:00 – 08:45',
        subject: 'Mathematics',
        gradeSection: 'Class 7 · Section A',
        room: 'Room 204',
        studentsCount: 32,
        attendanceMarked: true
    },
    {
        id: 'slot-2',
        time: '09:00 – 09:45',
        subject: 'Additional Mathematics',
        gradeSection: 'Class 9 · Section B',
        room: 'Room 301',
        studentsCount: 28,
        attendanceMarked: true
    },
    {
        id: 'slot-3',
        time: '10:15 – 11:00',
        subject: 'Mathematics',
        gradeSection: 'Class 7 · Section C',
        room: 'Room 112',
        studentsCount: 34,
        attendanceMarked: false
    },
    {
        id: 'slot-4',
        time: '11:45 – 12:30',
        subject: 'Applied Geometry',
        gradeSection: 'Class 9 · Section A',
        room: 'Lab 02',
        studentsCount: 26,
        attendanceMarked: false
    }
];
const MOCK_LEAVE_QUEUE = [
    {
        id: 'lv-1',
        applicantName: 'Hina Waheed',
        roleLabel: 'Science Teacher',
        leaveType: 'Medical Leave',
        dateRange: 'Dec 11 – Dec 12',
        days: 2,
        status: 'pending'
    },
    {
        id: 'lv-2',
        applicantName: 'Faisal Nadeem',
        roleLabel: 'Lab Coordinator',
        leaveType: 'Casual Leave',
        dateRange: 'Dec 15',
        days: 1,
        status: 'pending'
    },
    {
        id: 'lv-3',
        applicantName: 'Zainab Tariq',
        roleLabel: 'Student · Class 7 · A',
        leaveType: 'Family Travel',
        dateRange: 'Dec 18 – Dec 19',
        days: 2,
        status: 'approved'
    },
    {
        id: 'lv-4',
        applicantName: 'Rizwan Ahmed',
        roleLabel: 'Accounts Officer',
        leaveType: 'Annual Leave',
        dateRange: 'Dec 22 – Dec 24',
        days: 3,
        status: 'pending'
    }
];
const MOCK_UPCOMING_EVENTS = [
    {
        id: 'ev-1',
        title: 'Winter Term Mid-Year Assessments Begin',
        dateLabel: 'Dec 14, 2026',
        category: 'Exam'
    },
    {
        id: 'ev-2',
        title: 'Parent-Teacher Progress Conference',
        dateLabel: 'Dec 19, 2026',
        category: 'Parent Meeting'
    },
    {
        id: 'ev-3',
        title: 'Faculty Curriculum & Lesson Plan Audit',
        dateLabel: 'Dec 21, 2026',
        category: 'Faculty'
    },
    {
        id: 'ev-4',
        title: 'Winter Recess Break',
        dateLabel: 'Dec 25 – Jan 02',
        category: 'Holiday'
    }
];
const MOCK_CHILD_HOMEWORK = {
    'child-zainab': [
        {
            id: 'hw-1',
            subject: 'Mathematics',
            title: 'Linear Inequalities Problem Set #4',
            dueDate: 'Tomorrow, 08:30 AM',
            status: 'pending'
        },
        {
            id: 'hw-2',
            subject: 'English Literature',
            title: 'Comparative Essay Draft: Chapter 6',
            dueDate: 'Dec 12, 2026',
            status: 'pending'
        },
        {
            id: 'hw-3',
            subject: 'Computer Science',
            title: 'Flowchart & Pseudocode Worksheet',
            dueDate: 'Dec 08, 2026',
            status: 'graded',
            score: '19 / 20'
        }
    ],
    'child-hamza': [
        {
            id: 'hw-4',
            subject: 'General Science',
            title: 'Solar System Diagram & Notes',
            dueDate: 'Tomorrow, 09:00 AM',
            status: 'pending'
        },
        {
            id: 'hw-5',
            subject: 'Mathematics',
            title: 'Fractions & Decimals Drill Sheet',
            dueDate: 'Dec 11, 2026',
            status: 'pending'
        },
        {
            id: 'hw-6',
            subject: 'Social Studies',
            title: 'Indus Valley Civilization Map Activity',
            dueDate: 'Dec 13, 2026',
            status: 'pending'
        },
        {
            id: 'hw-7',
            subject: 'Urdu',
            title: 'Reading Comprehension Passage 3',
            dueDate: 'Dec 07, 2026',
            status: 'graded',
            score: '18 / 20'
        }
    ],
    'child-amina': [
        {
            id: 'hw-8',
            subject: 'Physics',
            title: 'Kinematics Lab Observation Journal',
            dueDate: 'Dec 13, 2026',
            status: 'pending'
        },
        {
            id: 'hw-9',
            subject: 'Chemistry',
            title: 'Periodic Trends Summary Table',
            dueDate: 'Dec 08, 2026',
            status: 'submitted'
        },
        {
            id: 'hw-10',
            subject: 'Mathematics',
            title: 'Quadratic Equations Exercise 3.4',
            dueDate: 'Dec 06, 2026',
            status: 'graded',
            score: '24 / 25'
        }
    ]
};
const INITIAL_STAFF_MEMBERS = [
    // Al-Huda Main (Karachi)
    {
        id: 'stf-bilal',
        schoolId: 'sch-al-huda-main',
        name: 'Bilal Mahmood',
        email: 'bilal.mahmood@alhuda.edu.pk',
        phone: '+92 300 241 8812',
        roleTitle: 'Teacher',
        department: 'Mathematics',
        joiningDate: '2021-08-15',
        status: 'Active',
        monthlySalary: 55000,
        leaveBalance: {
            casual: 8,
            sick: 10,
            annual: 14
        },
        assignedClasses: [
            'Class 7',
            'Class 9'
        ]
    },
    {
        id: 'stf-hina',
        schoolId: 'sch-al-huda-main',
        name: 'Hina Waheed',
        email: 'hina.waheed@alhuda.edu.pk',
        phone: '+92 321 890 4421',
        roleTitle: 'Teacher',
        department: 'Sciences',
        joiningDate: '2022-03-01',
        status: 'Active',
        monthlySalary: 48000,
        leaveBalance: {
            casual: 6,
            sick: 7,
            annual: 12
        },
        assignedClasses: [
            'Prep',
            'Class 7'
        ]
    },
    {
        id: 'stf-sadia',
        schoolId: 'sch-al-huda-main',
        name: 'Sadia Kamran',
        email: 'sadia.kamran@alhuda.edu.pk',
        phone: '+92 333 419 0052',
        roleTitle: 'Coordinator',
        department: 'Middle School Academics',
        joiningDate: '2020-01-10',
        status: 'Active',
        monthlySalary: 65000,
        leaveBalance: {
            casual: 5,
            sick: 9,
            annual: 16
        },
        assignedClasses: []
    },
    {
        id: 'stf-rizwan',
        schoolId: 'sch-al-huda-main',
        name: 'Rizwan Ahmed',
        email: 'rizwan.ahmed@alhuda.edu.pk',
        phone: '+92 301 774 3910',
        roleTitle: 'Accountant',
        department: 'Finance & Payroll',
        joiningDate: '2019-09-01',
        status: 'Active',
        monthlySalary: 60000,
        leaveBalance: {
            casual: 4,
            sick: 8,
            annual: 10
        },
        assignedClasses: []
    },
    {
        id: 'stf-farah',
        schoolId: 'sch-al-huda-main',
        name: 'Farah Naz',
        email: 'farah.naz@alhuda.edu.pk',
        phone: '+92 345 210 6634',
        roleTitle: 'Teacher',
        department: 'English Literature',
        joiningDate: '2023-02-14',
        status: 'On Leave',
        monthlySalary: 44000,
        leaveBalance: {
            casual: 3,
            sick: 4,
            annual: 11
        },
        assignedClasses: [
            'Playgroup',
            'Nursery',
            'Preschool'
        ]
    },
    {
        id: 'stf-imran-it',
        schoolId: 'sch-al-huda-main',
        name: 'Imran Ali',
        email: 'imran.ali@alhuda.edu.pk',
        phone: '+92 302 558 1920',
        roleTitle: 'Support',
        department: 'IT & Computer Labs',
        joiningDate: '2022-11-05',
        status: 'Active',
        monthlySalary: 38000,
        leaveBalance: {
            casual: 7,
            sick: 10,
            annual: 12
        },
        assignedClasses: []
    },
    // Korangi Campus (Branch)
    {
        id: 'stf-sana',
        schoolId: 'sch-al-huda-korangi',
        name: 'Sana Farhan',
        email: 'sana.farhan@alhuda.edu.pk',
        phone: '+92 300 812 5541',
        roleTitle: 'Teacher',
        department: 'General Science',
        joiningDate: '2022-08-01',
        status: 'Active',
        monthlySalary: 45000,
        leaveBalance: {
            casual: 7,
            sick: 8,
            annual: 13
        },
        assignedClasses: [
            'Nursery',
            'Class 3'
        ]
    },
    {
        id: 'stf-faisal',
        schoolId: 'sch-al-huda-korangi',
        name: 'Faisal Nadeem',
        email: 'faisal.nadeem@alhuda.edu.pk',
        phone: '+92 332 640 1189',
        roleTitle: 'Coordinator',
        department: 'Junior Campus',
        joiningDate: '2021-04-12',
        status: 'Active',
        monthlySalary: 58000,
        leaveBalance: {
            casual: 5,
            sick: 9,
            annual: 15
        },
        assignedClasses: []
    },
    {
        id: 'stf-zoya',
        schoolId: 'sch-al-huda-korangi',
        name: 'Zoya Malik',
        email: 'zoya.malik@alhuda.edu.pk',
        phone: '+92 322 441 9082',
        roleTitle: 'Teacher',
        department: 'Mathematics',
        joiningDate: '2023-08-20',
        status: 'Active',
        monthlySalary: 46000,
        leaveBalance: {
            casual: 9,
            sick: 10,
            annual: 14
        },
        assignedClasses: [
            'Class 3',
            'Class 7'
        ]
    },
    {
        id: 'stf-noman',
        schoolId: 'sch-al-huda-korangi',
        name: 'Noman Siddiqui',
        email: 'noman.siddiqui@alhuda.edu.pk',
        phone: '+92 315 204 7711',
        roleTitle: 'Admin Staff',
        department: 'Office Operations',
        joiningDate: '2021-09-01',
        status: 'On Leave',
        monthlySalary: 42000,
        leaveBalance: {
            casual: 2,
            sick: 6,
            annual: 9
        },
        assignedClasses: []
    },
    // Gulshan Campus (Branch)
    {
        id: 'stf-mahnoor',
        schoolId: 'sch-al-huda-gulshan',
        name: 'Mahnoor Iqbal',
        email: 'mahnoor.iqbal@alhuda.edu.pk',
        phone: '+92 300 492 3310',
        roleTitle: 'Teacher',
        department: 'English',
        joiningDate: '2022-01-17',
        status: 'Active',
        monthlySalary: 47000,
        leaveBalance: {
            casual: 8,
            sick: 9,
            annual: 14
        },
        assignedClasses: [
            'Class 7'
        ]
    },
    {
        id: 'stf-kashif',
        schoolId: 'sch-al-huda-gulshan',
        name: 'Kashif Raza',
        email: 'kashif.raza@alhuda.edu.pk',
        phone: '+92 331 992 1405',
        roleTitle: 'Teacher',
        department: 'Computer Science',
        joiningDate: '2023-03-06',
        status: 'Active',
        monthlySalary: 50000,
        leaveBalance: {
            casual: 7,
            sick: 10,
            annual: 12
        },
        assignedClasses: [
            'Class 7',
            'Class 9'
        ]
    },
    {
        id: 'stf-areeba',
        schoolId: 'sch-al-huda-gulshan',
        name: 'Areeba Khan',
        email: 'areeba.khan@alhuda.edu.pk',
        phone: '+92 321 710 8842',
        roleTitle: 'Accountant',
        department: 'Accounts',
        joiningDate: '2021-11-15',
        status: 'Active',
        monthlySalary: 54000,
        leaveBalance: {
            casual: 6,
            sick: 8,
            annual: 11
        },
        assignedClasses: []
    },
    // Crescent Grammar Academy (Lahore Main)
    {
        id: 'stf-usman',
        schoolId: 'sch-crescent-main',
        name: 'Usman Raza',
        email: 'usman.raza@crescentgrammar.edu.pk',
        phone: '+92 300 412 9087',
        roleTitle: 'Teacher',
        department: 'Physics',
        joiningDate: '2022-09-01',
        status: 'Active',
        monthlySalary: 62000,
        leaveBalance: {
            casual: 8,
            sick: 10,
            annual: 15
        },
        assignedClasses: [
            'Class 9'
        ]
    },
    {
        id: 'stf-rabia',
        schoolId: 'sch-crescent-main',
        name: 'Rabia Hassan',
        email: 'rabia.hassan@crescentgrammar.edu.pk',
        phone: '+92 321 884 5102',
        roleTitle: 'Coordinator',
        department: 'Senior Wing',
        joiningDate: '2021-02-01',
        status: 'Active',
        monthlySalary: 68000,
        leaveBalance: {
            casual: 6,
            sick: 7,
            annual: 14
        },
        assignedClasses: []
    },
    {
        id: 'stf-danish',
        schoolId: 'sch-crescent-main',
        name: 'Danish Javed',
        email: 'danish.javed@crescentgrammar.edu.pk',
        phone: '+92 333 771 2294',
        roleTitle: 'Teacher',
        department: 'Chemistry',
        joiningDate: '2024-01-08',
        status: 'Active',
        monthlySalary: 52000,
        leaveBalance: {
            casual: 9,
            sick: 10,
            annual: 12
        },
        assignedClasses: [
            'Class 7',
            'Class 9'
        ]
    },
    {
        id: 'stf-shahid',
        schoolId: 'sch-crescent-main',
        name: 'Shahid Mehmood',
        email: 'shahid.mehmood@crescentgrammar.edu.pk',
        phone: '+92 302 661 4820',
        roleTitle: 'Admin Staff',
        department: 'Operations',
        joiningDate: '2020-07-15',
        status: 'Active',
        monthlySalary: 45000,
        leaveBalance: {
            casual: 5,
            sick: 8,
            annual: 11
        },
        assignedClasses: []
    }
];
const INITIAL_STUDENTS = [
    // Al-Huda Main — Class 7 Section A (includes Zainab Tariq)
    {
        id: 'child-zainab',
        schoolId: 'sch-al-huda-main',
        admissionNo: 'AH-2026-0814',
        name: 'Zainab Tariq',
        className: 'Class 7',
        section: 'Section A',
        parentName: 'Tariq Javed',
        parentEmail: 'tariq.javed@example.com',
        loginId: 'zainab@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        monthlyFee: 12500,
        assignedDriverId: 'drv-alhuda-1',
        status: 'Active'
    },
    {
        id: 'stu-ah-02',
        schoolId: 'sch-al-huda-main',
        admissionNo: 'AH-2026-0815',
        name: 'Ahmed Raza',
        className: 'Class 7',
        section: 'Section A',
        parentName: 'Salman Raza',
        parentEmail: 'salman.raza@example.com',
        loginId: 'ahmed.raza@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        monthlyFee: 12500,
        assignedDriverId: 'drv-alhuda-1',
        status: 'Active'
    },
    {
        id: 'stu-ah-03',
        schoolId: 'sch-al-huda-main',
        admissionNo: 'AH-2026-0816',
        name: 'Maryam Sohail',
        className: 'Class 7',
        section: 'Section A',
        parentName: 'Sohail Akram',
        parentEmail: 'sohail.akram@example.com',
        loginId: 'maryam.sohail@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        monthlyFee: 12500,
        assignedDriverId: 'drv-alhuda-3',
        status: 'Active'
    },
    {
        id: 'stu-ah-04',
        schoolId: 'sch-al-huda-main',
        admissionNo: 'AH-2026-0817',
        name: 'Omar Farooq',
        className: 'Class 7',
        section: 'Section A',
        parentName: 'Khalid Farooq',
        parentEmail: 'khalid.farooq@example.com',
        loginId: 'omar.farooq@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        monthlyFee: 12500,
        status: 'Active'
    },
    {
        id: 'stu-ah-05',
        schoolId: 'sch-al-huda-main',
        admissionNo: 'AH-2026-0818',
        name: 'Ayesha Naveed',
        className: 'Class 7',
        section: 'Section A',
        parentName: 'Naveed Anjum',
        parentEmail: 'naveed.anjum@example.com',
        loginId: 'ayesha.naveed@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        monthlyFee: 12500,
        assignedDriverId: 'drv-alhuda-2',
        status: 'Active'
    },
    // Al-Huda Main — Class 7 Section B
    {
        id: 'stu-ah-06',
        schoolId: 'sch-al-huda-main',
        admissionNo: 'AH-2026-0831',
        name: 'Saad Mansoor',
        className: 'Class 7',
        section: 'Section B',
        parentName: 'Mansoor Alam',
        parentEmail: 'mansoor.alam@example.com',
        loginId: 'saad.mansoor@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        monthlyFee: 12500,
        assignedDriverId: 'drv-alhuda-2',
        status: 'Active'
    },
    {
        id: 'stu-ah-07',
        schoolId: 'sch-al-huda-main',
        admissionNo: 'AH-2026-0832',
        name: 'Hira Siddiqui',
        className: 'Class 7',
        section: 'Section B',
        parentName: 'Waqar Siddiqui',
        parentEmail: 'waqar.siddiqui@example.com',
        loginId: 'hira.siddiqui@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        monthlyFee: 12500,
        assignedDriverId: 'drv-alhuda-3',
        status: 'Active'
    },
    // Al-Huda Main — Class 9 Section A
    {
        id: 'stu-ah-08',
        schoolId: 'sch-al-huda-main',
        admissionNo: 'AH-2026-0901',
        name: 'Hassan Shah',
        className: 'Class 9',
        section: 'Section A',
        parentName: 'Asif Shah',
        parentEmail: 'asif.shah@example.com',
        loginId: 'hassan.shah@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        monthlyFee: 14500,
        status: 'Active'
    },
    {
        id: 'stu-ah-09',
        schoolId: 'sch-al-huda-main',
        admissionNo: 'AH-2026-0902',
        name: 'Fatima Zafar',
        className: 'Class 9',
        section: 'Section A',
        parentName: 'Zafar Iqbal',
        parentEmail: 'zafar.iqbal@example.com',
        loginId: 'fatima.zafar@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        monthlyFee: 14500,
        status: 'Active'
    },
    // Al-Huda Main — Early Years (Playgroup, Nursery, Preschool, Prep)
    {
        id: 'stu-ah-ey1',
        schoolId: 'sch-al-huda-main',
        admissionNo: 'AH-2026-0101',
        name: 'Ayan Kamran',
        className: 'Playgroup',
        section: 'Section A',
        parentName: 'Kamran Siddiqui',
        parentEmail: 'kamran.siddiqui@example.com',
        loginId: 'ayan.kamran@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        monthlyFee: 8500,
        status: 'Active'
    },
    {
        id: 'stu-ah-ey2',
        schoolId: 'sch-al-huda-main',
        admissionNo: 'AH-2026-0102',
        name: 'Anaya Bilal',
        className: 'Nursery',
        section: 'Section A',
        parentName: 'Bilal Qureshi',
        parentEmail: 'bilal.qureshi@example.com',
        loginId: 'anaya.bilal@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        monthlyFee: 9500,
        status: 'Active'
    },
    {
        id: 'stu-ah-ey3',
        schoolId: 'sch-al-huda-main',
        admissionNo: 'AH-2026-0103',
        name: 'Yusuf Adnan',
        className: 'Preschool',
        section: 'Section B',
        parentName: 'Adnan Malik',
        parentEmail: 'adnan.malik@example.com',
        loginId: 'yusuf.adnan@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        monthlyFee: 9500,
        status: 'Active'
    },
    {
        id: 'stu-ah-ey4',
        schoolId: 'sch-al-huda-main',
        admissionNo: 'AH-2026-0104',
        name: 'Inaya Farhan',
        className: 'Prep',
        section: 'Section A',
        parentName: 'Farhan Raza',
        parentEmail: 'farhan.raza@example.com',
        loginId: 'inaya.farhan@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        monthlyFee: 9800,
        status: 'Active'
    },
    // Korangi Campus — Class 3 Section B (includes Hamza Tariq)
    {
        id: 'child-hamza',
        schoolId: 'sch-al-huda-korangi',
        admissionNo: 'AK-2026-0529',
        name: 'Hamza Tariq',
        className: 'Class 3',
        section: 'Section B',
        parentName: 'Tariq Javed',
        parentEmail: 'tariq.javed@example.com',
        loginId: 'hamza@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        monthlyFee: 10500,
        assignedDriverId: 'drv-korangi-1',
        status: 'Active'
    },
    {
        id: 'stu-ak-02',
        schoolId: 'sch-al-huda-korangi',
        admissionNo: 'AK-2026-0530',
        name: 'Eman Kashif',
        className: 'Class 3',
        section: 'Section B',
        parentName: 'Kashif Ali',
        parentEmail: 'kashif.ali@example.com',
        loginId: 'eman.kashif@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        monthlyFee: 10500,
        assignedDriverId: 'drv-korangi-2',
        status: 'Active'
    },
    {
        id: 'stu-ak-03',
        schoolId: 'sch-al-huda-korangi',
        admissionNo: 'AK-2026-0531',
        name: 'Rayyan Qadir',
        className: 'Class 3',
        section: 'Section B',
        parentName: 'Abdul Qadir',
        parentEmail: 'abdul.qadir@example.com',
        loginId: 'rayyan.qadir@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        monthlyFee: 10500,
        status: 'Active'
    },
    {
        id: 'stu-ak-04',
        schoolId: 'sch-al-huda-korangi',
        admissionNo: 'AK-2026-0604',
        name: 'Laiba Nasir',
        className: 'Class 7',
        section: 'Section A',
        parentName: 'Nasir Hussain',
        parentEmail: 'nasir.hussain@example.com',
        loginId: 'laiba.nasir@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        monthlyFee: 11500,
        assignedDriverId: 'drv-korangi-1',
        status: 'Active'
    },
    {
        id: 'stu-ak-ey1',
        schoolId: 'sch-al-huda-korangi',
        admissionNo: 'AK-2026-0110',
        name: 'Hoorain Faisal',
        className: 'Nursery',
        section: 'Section A',
        parentName: 'Faisal Mahmood',
        parentEmail: 'faisal.mahmood@example.com',
        loginId: 'hoorain.faisal@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        monthlyFee: 8500,
        status: 'Active'
    },
    // Gulshan Campus — Class 7 Section A
    {
        id: 'stu-ag-01',
        schoolId: 'sch-al-huda-gulshan',
        admissionNo: 'AG-2026-0701',
        name: 'Daniyal Baig',
        className: 'Class 7',
        section: 'Section A',
        parentName: 'Mirza Baig',
        parentEmail: 'mirza.baig@example.com',
        loginId: 'daniyal.baig@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        monthlyFee: 11500,
        assignedDriverId: 'drv-gulshan-1',
        status: 'Active'
    },
    {
        id: 'stu-ag-02',
        schoolId: 'sch-al-huda-gulshan',
        admissionNo: 'AG-2026-0702',
        name: 'Sanaullah Khan',
        className: 'Class 7',
        section: 'Section A',
        parentName: 'Javed Khan',
        parentEmail: 'javed.khan@example.com',
        loginId: 'sanaullah.khan@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        monthlyFee: 11500,
        assignedDriverId: 'drv-gulshan-2',
        status: 'Active'
    },
    {
        id: 'stu-ag-03',
        schoolId: 'sch-al-huda-gulshan',
        admissionNo: 'AG-2026-0703',
        name: 'Alishba Tariq',
        className: 'Class 7',
        section: 'Section A',
        parentName: 'Tariq Aziz',
        parentEmail: 'tariq.aziz@example.com',
        loginId: 'alishba.tariq@alhuda.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        monthlyFee: 11500,
        status: 'Active'
    },
    // Crescent Grammar Academy — Class 9 Section C (includes Amina Tariq)
    {
        id: 'child-amina',
        schoolId: 'sch-crescent-main',
        admissionNo: 'CG-2026-0912',
        name: 'Amina Tariq',
        className: 'Class 9',
        section: 'Section C',
        parentName: 'Tariq Javed',
        parentEmail: 'tariq.javed@example.com',
        loginId: 'amina@crescent.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        monthlyFee: 15000,
        assignedDriverId: 'drv-crescent-1',
        status: 'Active'
    },
    {
        id: 'stu-cg-02',
        schoolId: 'sch-crescent-main',
        admissionNo: 'CG-2026-0913',
        name: 'Zaid Cheema',
        className: 'Class 9',
        section: 'Section C',
        parentName: 'Irfan Cheema',
        parentEmail: 'irfan.cheema@example.com',
        loginId: 'zaid.cheema@crescent.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        monthlyFee: 15000,
        assignedDriverId: 'drv-crescent-2',
        status: 'Active'
    },
    {
        id: 'stu-cg-03',
        schoolId: 'sch-crescent-main',
        admissionNo: 'CG-2026-0914',
        name: 'Noor Fatima',
        className: 'Class 9',
        section: 'Section C',
        parentName: 'Aslam Pervaiz',
        parentEmail: 'aslam.pervaiz@example.com',
        loginId: 'noor.fatima@crescent.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        monthlyFee: 15000,
        assignedDriverId: 'drv-crescent-1',
        status: 'Active'
    },
    {
        id: 'stu-cg-04',
        schoolId: 'sch-crescent-main',
        admissionNo: 'CG-2026-1002',
        name: 'Ibrahim Butt',
        className: 'Class 9',
        section: 'Section A',
        parentName: 'Kamran Butt',
        parentEmail: 'kamran.butt@example.com',
        loginId: 'ibrahim.butt@crescent.edu.pk',
        password: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_DEMO_PASSWORD"],
        monthlyFee: 15500,
        status: 'Active'
    }
];
const INITIAL_EMPLOYEE_ATTENDANCE = [
    // Al-Huda Main Today
    {
        id: 'ea-1',
        schoolId: 'sch-al-huda-main',
        staffId: 'stf-bilal',
        date: TODAY,
        status: 'Present',
        remarks: 'On time · 07:48 AM'
    },
    {
        id: 'ea-2',
        schoolId: 'sch-al-huda-main',
        staffId: 'stf-hina',
        date: TODAY,
        status: 'Present',
        remarks: ''
    },
    {
        id: 'ea-3',
        schoolId: 'sch-al-huda-main',
        staffId: 'stf-sadia',
        date: TODAY,
        status: 'Present',
        remarks: ''
    },
    {
        id: 'ea-4',
        schoolId: 'sch-al-huda-main',
        staffId: 'stf-rizwan',
        date: TODAY,
        status: 'Half Day',
        remarks: 'Bank audit visit afternoon'
    },
    {
        id: 'ea-5',
        schoolId: 'sch-al-huda-main',
        staffId: 'stf-farah',
        date: TODAY,
        status: 'On Leave',
        remarks: 'Approved sick leave'
    },
    {
        id: 'ea-6',
        schoolId: 'sch-al-huda-main',
        staffId: 'stf-imran-it',
        date: TODAY,
        status: 'Present',
        remarks: ''
    },
    // Al-Huda Main Yesterday
    {
        id: 'ea-7',
        schoolId: 'sch-al-huda-main',
        staffId: 'stf-bilal',
        date: YESTERDAY,
        status: 'Present',
        remarks: ''
    },
    {
        id: 'ea-8',
        schoolId: 'sch-al-huda-main',
        staffId: 'stf-hina',
        date: YESTERDAY,
        status: 'Present',
        remarks: ''
    },
    {
        id: 'ea-9',
        schoolId: 'sch-al-huda-main',
        staffId: 'stf-sadia',
        date: YESTERDAY,
        status: 'Present',
        remarks: ''
    },
    {
        id: 'ea-10',
        schoolId: 'sch-al-huda-main',
        staffId: 'stf-bilal',
        date: TWO_DAYS_AGO,
        status: 'Present',
        remarks: ''
    },
    // Korangi Today
    {
        id: 'ea-11',
        schoolId: 'sch-al-huda-korangi',
        staffId: 'stf-sana',
        date: TODAY,
        status: 'Present',
        remarks: ''
    },
    {
        id: 'ea-12',
        schoolId: 'sch-al-huda-korangi',
        staffId: 'stf-faisal',
        date: TODAY,
        status: 'Present',
        remarks: ''
    },
    {
        id: 'ea-13',
        schoolId: 'sch-al-huda-korangi',
        staffId: 'stf-zoya',
        date: TODAY,
        status: 'Present',
        remarks: ''
    },
    {
        id: 'ea-14',
        schoolId: 'sch-al-huda-korangi',
        staffId: 'stf-noman',
        date: TODAY,
        status: 'On Leave',
        remarks: 'Casual leave'
    },
    // Gulshan Today
    {
        id: 'ea-15',
        schoolId: 'sch-al-huda-gulshan',
        staffId: 'stf-mahnoor',
        date: TODAY,
        status: 'Present',
        remarks: ''
    },
    {
        id: 'ea-16',
        schoolId: 'sch-al-huda-gulshan',
        staffId: 'stf-kashif',
        date: TODAY,
        status: 'Present',
        remarks: ''
    },
    {
        id: 'ea-17',
        schoolId: 'sch-al-huda-gulshan',
        staffId: 'stf-areeba',
        date: TODAY,
        status: 'Half Day',
        remarks: 'Morning shift only'
    },
    // Crescent Today
    {
        id: 'ea-18',
        schoolId: 'sch-crescent-main',
        staffId: 'stf-usman',
        date: TODAY,
        status: 'Present',
        remarks: ''
    },
    {
        id: 'ea-19',
        schoolId: 'sch-crescent-main',
        staffId: 'stf-rabia',
        date: TODAY,
        status: 'Present',
        remarks: ''
    },
    {
        id: 'ea-20',
        schoolId: 'sch-crescent-main',
        staffId: 'stf-danish',
        date: TODAY,
        status: 'Present',
        remarks: ''
    },
    {
        id: 'ea-21',
        schoolId: 'sch-crescent-main',
        staffId: 'stf-shahid',
        date: TODAY,
        status: 'Absent',
        remarks: 'Unplanned absence'
    }
];
const INITIAL_STUDENT_ATTENDANCE = [
    // Al-Huda Main — Class 7 Section A (Today, Yesterday, 2 Days Ago)
    {
        id: 'sa-1',
        schoolId: 'sch-al-huda-main',
        studentId: 'child-zainab',
        className: 'Class 7',
        section: 'Section A',
        date: TODAY,
        status: 'Present',
        remarks: ''
    },
    {
        id: 'sa-2',
        schoolId: 'sch-al-huda-main',
        studentId: 'stu-ah-02',
        className: 'Class 7',
        section: 'Section A',
        date: TODAY,
        status: 'Present',
        remarks: ''
    },
    {
        id: 'sa-3',
        schoolId: 'sch-al-huda-main',
        studentId: 'stu-ah-03',
        className: 'Class 7',
        section: 'Section A',
        date: TODAY,
        status: 'Late',
        remarks: 'Bus delayed 10 mins'
    },
    {
        id: 'sa-4',
        schoolId: 'sch-al-huda-main',
        studentId: 'stu-ah-04',
        className: 'Class 7',
        section: 'Section A',
        date: TODAY,
        status: 'Present',
        remarks: ''
    },
    {
        id: 'sa-5',
        schoolId: 'sch-al-huda-main',
        studentId: 'stu-ah-05',
        className: 'Class 7',
        section: 'Section A',
        date: TODAY,
        status: 'Absent',
        remarks: 'Parent notified fever'
    },
    {
        id: 'sa-6',
        schoolId: 'sch-al-huda-main',
        studentId: 'child-zainab',
        className: 'Class 7',
        section: 'Section A',
        date: YESTERDAY,
        status: 'Present',
        remarks: ''
    },
    {
        id: 'sa-7',
        schoolId: 'sch-al-huda-main',
        studentId: 'child-zainab',
        className: 'Class 7',
        section: 'Section A',
        date: TWO_DAYS_AGO,
        status: 'Present',
        remarks: 'Participated in Math Olympiad prep'
    },
    // Al-Huda Main — Early Years
    {
        id: 'sa-ey1',
        schoolId: 'sch-al-huda-main',
        studentId: 'stu-ah-ey1',
        className: 'Playgroup',
        section: 'Section A',
        date: TODAY,
        status: 'Present',
        remarks: ''
    },
    {
        id: 'sa-ey2',
        schoolId: 'sch-al-huda-main',
        studentId: 'stu-ah-ey2',
        className: 'Nursery',
        section: 'Section A',
        date: TODAY,
        status: 'Present',
        remarks: ''
    },
    {
        id: 'sa-ey3',
        schoolId: 'sch-al-huda-main',
        studentId: 'stu-ah-ey4',
        className: 'Prep',
        section: 'Section A',
        date: TODAY,
        status: 'Present',
        remarks: ''
    },
    // Korangi Campus — Class 3 Section B
    {
        id: 'sa-8',
        schoolId: 'sch-al-huda-korangi',
        studentId: 'child-hamza',
        className: 'Class 3',
        section: 'Section B',
        date: TODAY,
        status: 'Present',
        remarks: ''
    },
    {
        id: 'sa-9',
        schoolId: 'sch-al-huda-korangi',
        studentId: 'stu-ak-02',
        className: 'Class 3',
        section: 'Section B',
        date: TODAY,
        status: 'Present',
        remarks: ''
    },
    {
        id: 'sa-10',
        schoolId: 'sch-al-huda-korangi',
        studentId: 'stu-ak-03',
        className: 'Class 3',
        section: 'Section B',
        date: TODAY,
        status: 'Leave',
        remarks: 'Approved family event'
    },
    {
        id: 'sa-11',
        schoolId: 'sch-al-huda-korangi',
        studentId: 'child-hamza',
        className: 'Class 3',
        section: 'Section B',
        date: YESTERDAY,
        status: 'Late',
        remarks: 'Arrived at 08:15 AM'
    },
    {
        id: 'sa-12',
        schoolId: 'sch-al-huda-korangi',
        studentId: 'child-hamza',
        className: 'Class 3',
        section: 'Section B',
        date: TWO_DAYS_AGO,
        status: 'Present',
        remarks: ''
    },
    // Crescent Grammar — Class 9 Section C
    {
        id: 'sa-13',
        schoolId: 'sch-crescent-main',
        studentId: 'child-amina',
        className: 'Class 9',
        section: 'Section C',
        date: TODAY,
        status: 'Present',
        remarks: ''
    },
    {
        id: 'sa-14',
        schoolId: 'sch-crescent-main',
        studentId: 'stu-cg-02',
        className: 'Class 9',
        section: 'Section C',
        date: TODAY,
        status: 'Present',
        remarks: ''
    },
    {
        id: 'sa-15',
        schoolId: 'sch-crescent-main',
        studentId: 'stu-cg-03',
        className: 'Class 9',
        section: 'Section C',
        date: TODAY,
        status: 'Present',
        remarks: ''
    },
    {
        id: 'sa-16',
        schoolId: 'sch-crescent-main',
        studentId: 'child-amina',
        className: 'Class 9',
        section: 'Section C',
        date: YESTERDAY,
        status: 'Present',
        remarks: ''
    }
];
const INITIAL_LEAVE_REQUESTS = [
    // Al-Huda Main
    {
        id: 'lr-1',
        schoolId: 'sch-al-huda-main',
        applicantType: 'EMPLOYEE',
        applicantId: 'stf-hina',
        applicantName: 'Hina Waheed',
        applicantMeta: 'Teacher · Sciences',
        leaveType: 'Sick',
        fromDate: TOMORROW,
        toDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(2),
        daysCount: 2,
        reason: 'Recovering from seasonal flu; lesson notes shared with coordinator.',
        status: 'Pending',
        payType: null,
        reviewNote: '',
        reviewedAt: null,
        reviewedBy: null
    },
    {
        id: 'lr-2',
        schoolId: 'sch-al-huda-main',
        applicantType: 'EMPLOYEE',
        applicantId: 'stf-rizwan',
        applicantName: 'Rizwan Ahmed',
        applicantMeta: 'Accountant · Finance & Payroll',
        leaveType: 'Annual',
        fromDate: IN_THREE_DAYS,
        toDate: IN_FIVE_DAYS,
        daysCount: 3,
        reason: 'Planned family visit out of city after monthly payroll closure.',
        status: 'Pending',
        payType: null,
        reviewNote: '',
        reviewedAt: null,
        reviewedBy: null
    },
    {
        id: 'lr-3',
        schoolId: 'sch-al-huda-main',
        applicantType: 'EMPLOYEE',
        applicantId: 'stf-bilal',
        applicantName: 'Bilal Mahmood',
        applicantMeta: 'Teacher · Mathematics',
        leaveType: 'Casual',
        fromDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-5),
        toDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-5),
        daysCount: 1,
        reason: 'Personal documentation appointment at municipal office.',
        status: 'Approved',
        payType: 'PAID',
        reviewNote: 'Approved as Paid Leave · substitute arranged for Class 7 Section A.',
        reviewedAt: new Date(now - 6 * DAY_MS).toISOString(),
        reviewedBy: 'Dr. Ayesha Siddiqui'
    },
    {
        id: 'lr-10',
        schoolId: 'sch-al-huda-main',
        applicantType: 'EMPLOYEE',
        applicantId: 'stf-farah',
        applicantName: 'Farah Naz',
        applicantMeta: 'Teacher · English Literature',
        leaveType: 'Casual',
        fromDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-1),
        toDate: TODAY,
        daysCount: 2,
        reason: 'Extended family travel beyond monthly casual quota.',
        status: 'Approved',
        payType: 'UNPAID',
        reviewNote: 'Approved as Unpaid Leave; no quota deduction applied.',
        reviewedAt: new Date(now - 2 * DAY_MS).toISOString(),
        reviewedBy: 'Dr. Ayesha Siddiqui'
    },
    {
        id: 'lr-11',
        schoolId: 'sch-al-huda-main',
        applicantType: 'EMPLOYEE',
        applicantId: 'stf-bilal',
        applicantName: 'Bilal Mahmood',
        applicantMeta: 'Teacher · Mathematics',
        leaveType: 'Annual',
        fromDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-12),
        toDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-11),
        daysCount: 2,
        reason: 'Attending external mathematics symposium in Lahore.',
        status: 'Approved',
        payType: 'UNPAID',
        reviewNote: 'Approved as Unpaid Leave during midterm grading week.',
        reviewedAt: new Date(now - 13 * DAY_MS).toISOString(),
        reviewedBy: 'Dr. Ayesha Siddiqui'
    },
    {
        id: 'lr-12',
        schoolId: 'sch-al-huda-main',
        applicantType: 'EMPLOYEE',
        applicantId: 'stf-imran-it',
        applicantName: 'Imran Ali',
        applicantMeta: 'Support · IT & Computer Labs',
        leaveType: 'Casual',
        fromDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-3),
        toDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-3),
        daysCount: 1,
        reason: 'Personal errand during school hours.',
        status: 'Rejected',
        payType: null,
        reviewNote: 'Computer lab practical assessments required full IT coverage.',
        reviewedAt: new Date(now - 4 * DAY_MS).toISOString(),
        reviewedBy: 'Dr. Ayesha Siddiqui'
    },
    {
        id: 'lr-4',
        schoolId: 'sch-al-huda-main',
        applicantType: 'STUDENT',
        applicantId: 'child-zainab',
        applicantName: 'Zainab Tariq',
        applicantMeta: 'Class 7 · Section A (AH-2026-0814)',
        leaveType: 'Casual',
        fromDate: IN_THREE_DAYS,
        toDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(4),
        daysCount: 2,
        reason: 'Attending elder cousin wedding ceremony in Islamabad.',
        status: 'Pending',
        payType: null,
        reviewNote: '',
        reviewedAt: null,
        reviewedBy: null
    },
    {
        id: 'lr-5',
        schoolId: 'sch-al-huda-main',
        applicantType: 'STUDENT',
        applicantId: 'stu-ah-02',
        applicantName: 'Ahmed Raza',
        applicantMeta: 'Class 7 · Section A (AH-2026-0815)',
        leaveType: 'Emergency',
        fromDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-4),
        toDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-3),
        daysCount: 2,
        reason: 'Urgent dental procedure.',
        status: 'APPROVED',
        payType: null,
        reviewNote: 'Medical note verified.',
        reviewedAt: new Date(now - 4 * DAY_MS).toISOString(),
        reviewedBy: 'Dr. Ayesha Siddiqui'
    },
    // Korangi Campus
    {
        id: 'lr-6',
        schoolId: 'sch-al-huda-korangi',
        applicantType: 'EMPLOYEE',
        applicantId: 'stf-faisal',
        applicantName: 'Faisal Nadeem',
        applicantMeta: 'Coordinator · Junior Campus',
        leaveType: 'Casual',
        fromDate: TOMORROW,
        toDate: TOMORROW,
        daysCount: 1,
        reason: 'Parent-teacher meeting at son’s college.',
        status: 'Pending',
        payType: null,
        reviewNote: '',
        reviewedAt: null,
        reviewedBy: null
    },
    {
        id: 'lr-13',
        schoolId: 'sch-al-huda-korangi',
        applicantType: 'EMPLOYEE',
        applicantId: 'stf-noman',
        applicantName: 'Noman Siddiqui',
        applicantMeta: 'Admin Staff · Office Operations',
        leaveType: 'Casual',
        fromDate: TODAY,
        toDate: TOMORROW,
        daysCount: 2,
        reason: 'Urgent property paperwork outside city.',
        status: 'Approved',
        payType: 'UNPAID',
        reviewNote: 'Granted as Unpaid Leave; front desk backup assigned.',
        reviewedAt: new Date(now - 1 * DAY_MS).toISOString(),
        reviewedBy: 'Kamran Qureshi'
    },
    {
        id: 'lr-7',
        schoolId: 'sch-al-huda-korangi',
        applicantType: 'STUDENT',
        applicantId: 'child-hamza',
        applicantName: 'Hamza Tariq',
        applicantMeta: 'Class 3 · Section B (AK-2026-0529)',
        leaveType: 'Sick',
        fromDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-6),
        toDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-6),
        daysCount: 1,
        reason: 'Mild fever and rest advised by pediatrician.',
        status: 'APPROVED',
        payType: null,
        reviewNote: 'Approved by campus admin.',
        reviewedAt: new Date(now - 6 * DAY_MS).toISOString(),
        reviewedBy: 'Kamran Qureshi'
    },
    // Crescent Grammar Academy
    {
        id: 'lr-8',
        schoolId: 'sch-crescent-main',
        applicantType: 'EMPLOYEE',
        applicantId: 'stf-danish',
        applicantName: 'Danish Javed',
        applicantMeta: 'Teacher · Chemistry',
        leaveType: 'Casual',
        fromDate: IN_THREE_DAYS,
        toDate: IN_THREE_DAYS,
        daysCount: 1,
        reason: 'University convocation attendance.',
        status: 'Pending',
        payType: null,
        reviewNote: '',
        reviewedAt: null,
        reviewedBy: null
    },
    {
        id: 'lr-9',
        schoolId: 'sch-crescent-main',
        applicantType: 'STUDENT',
        applicantId: 'child-amina',
        applicantName: 'Amina Tariq',
        applicantMeta: 'Class 9 · Section C (CG-2026-0912)',
        leaveType: 'Casual',
        fromDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-2),
        toDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-2),
        daysCount: 1,
        reason: 'Family travel.',
        status: 'Rejected',
        payType: null,
        reviewNote: 'Conflicts with mandatory Physics practical lab.',
        reviewedAt: new Date(now - 3 * DAY_MS).toISOString(),
        reviewedBy: 'Tariq Mehmood'
    }
];
const INITIAL_EXAM_MARKS = [
    // Al-Huda Main — Class 7 Section A — Midterm Exam (Published)
    {
        id: 'mk-1',
        schoolId: 'sch-al-huda-main',
        studentId: 'child-zainab',
        studentName: 'Zainab Tariq',
        admissionNo: 'AH-2026-0814',
        className: 'Class 7',
        section: 'Section A',
        examName: 'Midterm Exam',
        subject: 'Mathematics',
        obtainedMarks: 94,
        totalMarks: 100,
        status: 'Published',
        updatedAt: new Date(now - 4 * DAY_MS).toISOString()
    },
    {
        id: 'mk-2',
        schoolId: 'sch-al-huda-main',
        studentId: 'stu-ah-02',
        studentName: 'Ahmed Raza',
        admissionNo: 'AH-2026-0815',
        className: 'Class 7',
        section: 'Section A',
        examName: 'Midterm Exam',
        subject: 'Mathematics',
        obtainedMarks: 82,
        totalMarks: 100,
        status: 'Published',
        updatedAt: new Date(now - 4 * DAY_MS).toISOString()
    },
    {
        id: 'mk-3',
        schoolId: 'sch-al-huda-main',
        studentId: 'stu-ah-03',
        studentName: 'Maryam Sohail',
        admissionNo: 'AH-2026-0816',
        className: 'Class 7',
        section: 'Section A',
        examName: 'Midterm Exam',
        subject: 'Mathematics',
        obtainedMarks: 76,
        totalMarks: 100,
        status: 'Published',
        updatedAt: new Date(now - 4 * DAY_MS).toISOString()
    },
    {
        id: 'mk-4',
        schoolId: 'sch-al-huda-main',
        studentId: 'stu-ah-04',
        studentName: 'Omar Farooq',
        admissionNo: 'AH-2026-0817',
        className: 'Class 7',
        section: 'Section A',
        examName: 'Midterm Exam',
        subject: 'Mathematics',
        obtainedMarks: 68,
        totalMarks: 100,
        status: 'Published',
        updatedAt: new Date(now - 4 * DAY_MS).toISOString()
    },
    {
        id: 'mk-5',
        schoolId: 'sch-al-huda-main',
        studentId: 'stu-ah-05',
        studentName: 'Ayesha Naveed',
        admissionNo: 'AH-2026-0818',
        className: 'Class 7',
        section: 'Section A',
        examName: 'Midterm Exam',
        subject: 'Mathematics',
        obtainedMarks: 91,
        totalMarks: 100,
        status: 'Published',
        updatedAt: new Date(now - 4 * DAY_MS).toISOString()
    },
    // Additional published subjects for Zainab Tariq (Midterm Exam)
    {
        id: 'mk-6',
        schoolId: 'sch-al-huda-main',
        studentId: 'child-zainab',
        studentName: 'Zainab Tariq',
        admissionNo: 'AH-2026-0814',
        className: 'Class 7',
        section: 'Section A',
        examName: 'Midterm Exam',
        subject: 'English Literature',
        obtainedMarks: 89,
        totalMarks: 100,
        status: 'Published',
        updatedAt: new Date(now - 3 * DAY_MS).toISOString()
    },
    {
        id: 'mk-7',
        schoolId: 'sch-al-huda-main',
        studentId: 'child-zainab',
        studentName: 'Zainab Tariq',
        admissionNo: 'AH-2026-0814',
        className: 'Class 7',
        section: 'Section A',
        examName: 'Midterm Exam',
        subject: 'Computer Science',
        obtainedMarks: 96,
        totalMarks: 100,
        status: 'Published',
        updatedAt: new Date(now - 2 * DAY_MS).toISOString()
    },
    // Draft Monthly Test marks (hidden from Student until Published)
    {
        id: 'mk-8',
        schoolId: 'sch-al-huda-main',
        studentId: 'child-zainab',
        studentName: 'Zainab Tariq',
        admissionNo: 'AH-2026-0814',
        className: 'Class 7',
        section: 'Section A',
        examName: 'Monthly Test',
        subject: 'Mathematics',
        obtainedMarks: 46,
        totalMarks: 50,
        status: 'Draft',
        updatedAt: new Date(now - 1 * DAY_MS).toISOString()
    },
    {
        id: 'mk-9',
        schoolId: 'sch-al-huda-main',
        studentId: 'stu-ah-02',
        studentName: 'Ahmed Raza',
        admissionNo: 'AH-2026-0815',
        className: 'Class 7',
        section: 'Section A',
        examName: 'Monthly Test',
        subject: 'Mathematics',
        obtainedMarks: 41,
        totalMarks: 50,
        status: 'Draft',
        updatedAt: new Date(now - 1 * DAY_MS).toISOString()
    },
    // Korangi Campus — Class 3 Section B (Published for Hamza Tariq)
    {
        id: 'mk-10',
        schoolId: 'sch-al-huda-korangi',
        studentId: 'child-hamza',
        studentName: 'Hamza Tariq',
        admissionNo: 'AK-2026-0529',
        className: 'Class 3',
        section: 'Section B',
        examName: 'Midterm Exam',
        subject: 'General Science',
        obtainedMarks: 86,
        totalMarks: 100,
        status: 'Published',
        updatedAt: new Date(now - 3 * DAY_MS).toISOString()
    },
    {
        id: 'mk-11',
        schoolId: 'sch-al-huda-korangi',
        studentId: 'child-hamza',
        studentName: 'Hamza Tariq',
        admissionNo: 'AK-2026-0529',
        className: 'Class 3',
        section: 'Section B',
        examName: 'Midterm Exam',
        subject: 'Mathematics',
        obtainedMarks: 84,
        totalMarks: 100,
        status: 'Published',
        updatedAt: new Date(now - 3 * DAY_MS).toISOString()
    },
    {
        id: 'mk-12',
        schoolId: 'sch-al-huda-korangi',
        studentId: 'stu-ak-02',
        studentName: 'Eman Kashif',
        admissionNo: 'AK-2026-0530',
        className: 'Class 3',
        section: 'Section B',
        examName: 'Midterm Exam',
        subject: 'General Science',
        obtainedMarks: 92,
        totalMarks: 100,
        status: 'Published',
        updatedAt: new Date(now - 3 * DAY_MS).toISOString()
    },
    // Crescent Grammar Academy — Class 9 Section C (Published for Amina Tariq)
    {
        id: 'mk-13',
        schoolId: 'sch-crescent-main',
        studentId: 'child-amina',
        studentName: 'Amina Tariq',
        admissionNo: 'CG-2026-0912',
        className: 'Class 9',
        section: 'Section C',
        examName: 'Midterm Exam',
        subject: 'Physics',
        obtainedMarks: 88,
        totalMarks: 100,
        status: 'Published',
        updatedAt: new Date(now - 2 * DAY_MS).toISOString()
    },
    {
        id: 'mk-14',
        schoolId: 'sch-crescent-main',
        studentId: 'child-amina',
        studentName: 'Amina Tariq',
        admissionNo: 'CG-2026-0912',
        className: 'Class 9',
        section: 'Section C',
        examName: 'Midterm Exam',
        subject: 'Chemistry',
        obtainedMarks: 81,
        totalMarks: 100,
        status: 'Published',
        updatedAt: new Date(now - 2 * DAY_MS).toISOString()
    }
];
const INITIAL_HOMEWORK_ITEMS = [
    // Al-Huda Main — Class 7 Section A
    {
        id: 'hw-item-1',
        schoolId: 'sch-al-huda-main',
        className: 'Class 7',
        section: 'Section A',
        subject: 'Mathematics',
        title: 'Linear Inequalities Problem Set #4',
        instructions: 'Solve Exercises 4.2 (Questions 1–12) in your neat notebook and plot number-line graphs for all compound inequalities.',
        dueDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(1),
        attachmentName: 'Ch4_Linear_Inequalities_Worksheet.pdf',
        assignedBy: 'Bilal Mahmood',
        createdAt: new Date(now - 1 * DAY_MS).toISOString(),
        completedStudentIds: [
            'stu-ah-02',
            'stu-ah-04'
        ]
    },
    {
        id: 'hw-item-2',
        schoolId: 'sch-al-huda-main',
        className: 'Class 7',
        section: 'Section A',
        subject: 'English Literature',
        title: 'Comparative Character Essay: Chapter 6',
        instructions: 'Write a 400-word comparative analysis highlighting two key themes with at least three cited quotations from the text.',
        dueDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(4),
        attachmentName: 'Essay_Rubric_Middle.docx',
        assignedBy: 'Farah Naz',
        createdAt: new Date(now - 2 * DAY_MS).toISOString(),
        completedStudentIds: [
            'stu-ah-03'
        ]
    },
    {
        id: 'hw-item-3',
        schoolId: 'sch-al-huda-main',
        className: 'Class 7',
        section: 'Section A',
        subject: 'Computer Science',
        title: 'Flowchart & Pseudocode Logic Drill',
        instructions: 'Draw flowcharts for finding the maximum of three numbers and checking prime numbers using standard loop symbols.',
        dueDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-1),
        attachmentName: 'Pseudocode_Template.pdf',
        assignedBy: 'Imran Ali',
        createdAt: new Date(now - 5 * DAY_MS).toISOString(),
        completedStudentIds: [
            'child-zainab',
            'stu-ah-02',
            'stu-ah-05'
        ]
    },
    {
        id: 'hw-item-4',
        schoolId: 'sch-al-huda-main',
        className: 'Class 9',
        section: 'Section A',
        subject: 'Physics',
        title: 'Kinematics Velocity-Time Graph Lab Sheet',
        instructions: 'Calculate uniform acceleration and total displacement from the three velocity-time graphs attached.',
        dueDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(3),
        attachmentName: 'Kinematics_Graphs_Lab2.pdf',
        assignedBy: 'Hina Waheed',
        createdAt: new Date(now - 1 * DAY_MS).toISOString(),
        completedStudentIds: [
            'stu-ah-08'
        ]
    },
    {
        id: 'hw-item-ey1',
        schoolId: 'sch-al-huda-main',
        className: 'Prep',
        section: 'Section A',
        subject: 'English Language',
        title: 'Phonics Tracing & Sound Matching Sheet',
        instructions: 'Trace uppercase and lowercase vowel blends and match each picture with its starting sound.',
        dueDate: TODAY,
        attachmentName: 'Prep_Phonics_Workbook_Sheet3.pdf',
        assignedBy: 'Farah Naz',
        createdAt: new Date(now - 1 * DAY_MS).toISOString(),
        completedStudentIds: []
    },
    // Korangi Campus — Class 3 Section B
    {
        id: 'hw-item-5',
        schoolId: 'sch-al-huda-korangi',
        className: 'Class 3',
        section: 'Section B',
        subject: 'General Science',
        title: 'Solar System Planetary Model & Facts Card',
        instructions: 'Create a labeled diagram of the inner and outer planets and list two distinguishing characteristics for each.',
        dueDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(1),
        attachmentName: 'Solar_System_Reference.pdf',
        assignedBy: 'Sana Farhan',
        createdAt: new Date(now - 2 * DAY_MS).toISOString(),
        completedStudentIds: [
            'stu-ak-02'
        ]
    },
    {
        id: 'hw-item-6',
        schoolId: 'sch-al-huda-korangi',
        className: 'Class 3',
        section: 'Section B',
        subject: 'Mathematics',
        title: 'Fractions & Decimals Conversion Practice',
        instructions: 'Complete workbook pages 38–39 and verify answers by converting back to simplest fraction form.',
        dueDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(5),
        assignedBy: 'Zoya Malik',
        createdAt: new Date(now - 1 * DAY_MS).toISOString(),
        completedStudentIds: []
    },
    // Gulshan Campus — Class 7 Section A
    {
        id: 'hw-item-7',
        schoolId: 'sch-al-huda-gulshan',
        className: 'Class 7',
        section: 'Section A',
        subject: 'Computer Science',
        title: 'HTML Semantic Structure Exercise',
        instructions: 'Draft a clean single-page article outline using header, nav, main, section, and footer tags.',
        dueDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(2),
        assignedBy: 'Kashif Raza',
        createdAt: new Date(now - 1 * DAY_MS).toISOString(),
        completedStudentIds: [
            'stu-ag-01'
        ]
    },
    // Crescent Grammar Academy — Class 9 Section C
    {
        id: 'hw-item-8',
        schoolId: 'sch-crescent-main',
        className: 'Class 9',
        section: 'Section C',
        subject: 'Physics',
        title: 'Pendulum Period Practical Journal',
        instructions: 'Tabulate five pendulum lengths, average 20-oscillation readings, and plot L vs T² on graph paper.',
        dueDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(2),
        attachmentName: 'Physics_Lab_Manual_Ch2.pdf',
        assignedBy: 'Usman Raza',
        createdAt: new Date(now - 1 * DAY_MS).toISOString(),
        completedStudentIds: [
            'stu-cg-02'
        ]
    }
];
const INITIAL_CALENDAR_EVENTS = [
    // Al-Huda Main
    {
        id: 'cal-1',
        schoolId: 'sch-al-huda-main',
        title: 'Winter Midterm Examinations',
        category: 'Exam',
        startDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(5),
        endDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(9),
        description: 'Core subject midterm assessments for Middle & Matric / Secondary classes across main campus halls.'
    },
    {
        id: 'cal-2',
        schoolId: 'sch-al-huda-main',
        title: 'Parent-Teacher Progress Conference',
        category: 'PTM',
        startDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(11),
        endDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(11),
        description: 'Individual 15-minute review slots with homeroom and subject faculty (09:00 AM – 02:30 PM).'
    },
    {
        id: 'cal-3',
        schoolId: 'sch-al-huda-main',
        title: 'Annual Science & Robotics Exhibition',
        category: 'School Event',
        startDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(2),
        endDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(2),
        description: 'Student STEM project showcase in the Main Auditorium open to parents and guests.'
    },
    {
        id: 'cal-4',
        schoolId: 'sch-al-huda-main',
        title: 'Winter Academic Recess',
        category: 'Holiday',
        startDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(16),
        endDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(22),
        description: 'Campus closed for students and faculty during winter holidays.'
    },
    {
        id: 'cal-5',
        schoolId: 'sch-al-huda-main',
        title: 'Spring Term Orientation & Assembly',
        category: 'School Event',
        startDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(27),
        endDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(27),
        description: 'Welcome assembly and distribution of Spring Term timetables.'
    },
    // Korangi Campus
    {
        id: 'cal-6',
        schoolId: 'sch-al-huda-korangi',
        title: 'Junior Campus Sports Day',
        category: 'School Event',
        startDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(3),
        endDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(3),
        description: 'Track events and inter-house relay races at Korangi athletic grounds.'
    },
    {
        id: 'cal-7',
        schoolId: 'sch-al-huda-korangi',
        title: 'Primary & Early Years Quiz Week',
        category: 'Exam',
        startDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(6),
        endDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(9),
        description: 'Written and oral evaluations for Early Years and Primary wing sections.'
    },
    {
        id: 'cal-8',
        schoolId: 'sch-al-huda-korangi',
        title: 'Korangi Branch PTM',
        category: 'PTM',
        startDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(12),
        endDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(12),
        description: 'Report card distribution and parent consultations.'
    },
    // Gulshan Campus
    {
        id: 'cal-9',
        schoolId: 'sch-al-huda-gulshan',
        title: 'Gulshan Coding Olympiad',
        category: 'School Event',
        startDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(4),
        endDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(4),
        description: 'Inter-section logic and web development showcase.'
    },
    {
        id: 'cal-10',
        schoolId: 'sch-al-huda-gulshan',
        title: 'Winter Break',
        category: 'Holiday',
        startDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(16),
        endDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(22),
        description: 'Campus closed for seasonal recess.'
    },
    // Crescent Grammar Academy
    {
        id: 'cal-11',
        schoolId: 'sch-crescent-main',
        title: 'Senior Wing Physics & Chemistry Practicals',
        category: 'Exam',
        startDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(7),
        endDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(8),
        description: 'Mandatory laboratory practical assessments for Grades 9 and 10.'
    },
    {
        id: 'cal-12',
        schoolId: 'sch-crescent-main',
        title: 'Term 1 Parent-Teacher Meeting',
        category: 'PTM',
        startDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(14),
        endDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(14),
        description: 'Guardian review of midterm marks and winter study plan.'
    }
];
const INITIAL_LESSON_PLANS = [
    // Al-Huda Main
    {
        id: 'lp-1',
        schoolId: 'sch-al-huda-main',
        teacherName: 'Bilal Mahmood',
        className: 'Class 7',
        section: 'Section A',
        subject: 'Mathematics',
        weekLabel: 'Week 12 · Dec',
        targetDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(0),
        topic: 'Solving & Graphing Compound Linear Inequalities',
        objectives: 'Students will isolate variables across multi-step inequalities, reverse signs accurately on negative multiplication, and represent intervals on number lines.',
        teachingMethod: 'Guided whiteboard modeling, paired problem stations, and exit-ticket check.',
        status: 'In Progress',
        adminReviewed: true,
        adminNote: 'Well-structured pacing; great inclusion of visual number-line checks.'
    },
    {
        id: 'lp-2',
        schoolId: 'sch-al-huda-main',
        teacherName: 'Bilal Mahmood',
        className: 'Class 9',
        section: 'Section A',
        subject: 'Mathematics',
        weekLabel: 'Week 13 · Dec',
        targetDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(5),
        topic: 'Quadratic Factorization & Completing the Square',
        objectives: 'Students will factor trinomials cleanly and derive vertex form using completing the square.',
        teachingMethod: 'Worked examples followed by tiered practice sets.',
        status: 'Planned',
        adminReviewed: false
    },
    {
        id: 'lp-3',
        schoolId: 'sch-al-huda-main',
        teacherName: 'Hina Waheed',
        className: 'Class 9',
        section: 'Section A',
        subject: 'Physics',
        weekLabel: 'Week 11 · Dec',
        targetDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-3),
        topic: 'Equations of Uniformly Accelerated Motion',
        objectives: 'Derive the three kinematic equations graphically from velocity-time curves and apply to free-fall problems.',
        teachingMethod: 'Motion-sensor demonstration and collaborative numerical workshop.',
        status: 'Completed',
        adminReviewed: true,
        adminNote: 'Syllabus target met ahead of midterms.'
    },
    {
        id: 'lp-4',
        schoolId: 'sch-al-huda-main',
        teacherName: 'Farah Naz',
        className: 'Class 7',
        section: 'Section A',
        subject: 'English Literature',
        weekLabel: 'Week 12 · Dec',
        targetDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(2),
        topic: 'Comparative Essay Thesis & Evidence Integration',
        objectives: 'Draft arguable thesis statements and embed textual citations with analytical commentary.',
        teachingMethod: 'Socratic seminar and peer-review rubric workshop.',
        status: 'In Progress',
        adminReviewed: false
    },
    {
        id: 'lp-ey1',
        schoolId: 'sch-al-huda-main',
        teacherName: 'Farah Naz',
        className: 'Nursery',
        section: 'Section A',
        subject: 'English Language',
        weekLabel: 'Week 12 · Dec',
        targetDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(1),
        topic: 'Early Phonics Sounds & Picture-Letter Matching',
        objectives: 'Recognize initial consonant sounds through storytelling, flashcards, and tactile sand-tray letter tracing.',
        teachingMethod: 'Circle-time phonics songs, picture cards, and sensory tracing stations.',
        status: 'Planned',
        adminReviewed: true,
        adminNote: 'Approved for Early Years wing.'
    },
    // Korangi Campus
    {
        id: 'lp-5',
        schoolId: 'sch-al-huda-korangi',
        teacherName: 'Sana Farhan',
        className: 'Class 3',
        section: 'Section B',
        subject: 'General Science',
        weekLabel: 'Week 12 · Dec',
        targetDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(1),
        topic: 'Planetary Orbits & Phases of the Moon',
        objectives: 'Explain how Earth tilt causes seasons and model lunar phases using light-sphere demonstrations.',
        teachingMethod: 'Hands-on flashlight & globe lab with group observation journals.',
        status: 'In Progress',
        adminReviewed: false
    },
    // Gulshan Campus
    {
        id: 'lp-6',
        schoolId: 'sch-al-huda-gulshan',
        teacherName: 'Kashif Raza',
        className: 'Class 7',
        section: 'Section A',
        subject: 'Computer Science',
        weekLabel: 'Week 12 · Dec',
        targetDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(1),
        topic: 'Semantic HTML5 Document Structure',
        objectives: 'Build accessible webpage layouts distinguishing structural landmarks from generic containers.',
        teachingMethod: 'Live coding lab with pair debugging.',
        status: 'Planned',
        adminReviewed: false
    },
    // Crescent Grammar Academy
    {
        id: 'lp-7',
        schoolId: 'sch-crescent-main',
        teacherName: 'Usman Raza',
        className: 'Class 9',
        section: 'Section C',
        subject: 'Physics',
        weekLabel: 'Week 12 · Dec',
        targetDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(2),
        topic: 'Simple Harmonic Motion & Pendulum Period Lab',
        objectives: 'Measure oscillation periods accurately, minimize parallax error, and determine local gravitational acceleration g.',
        teachingMethod: 'Pre-lab briefing followed by small-group bench experiments.',
        status: 'In Progress',
        adminReviewed: true,
        adminNote: 'Lab safety checklist verified.'
    }
];
const INITIAL_DRIVERS = [
    // Al-Huda International School (Level 1 Main School - Karachi)
    {
        id: 'drv-alhuda-1',
        schoolId: 'sch-al-huda-main',
        driverName: 'Muhammad Saleem',
        contactNo: '+92 300 2458910',
        transportType: 'SCHOOL_VAN',
        vanType: 'SCHOOL_VAN',
        vanName: 'Toyota HiAce',
        vehicleNumber: 'KHI-7421',
        routeArea: 'DHA Phase 5 & 6 -> Main Gate',
        monthlySalary: 32000,
        assignedStudentsCount: 2,
        status: 'ACTIVE',
        createdAt: new Date(now - 45 * DAY_MS).toISOString()
    },
    {
        id: 'drv-alhuda-2',
        schoolId: 'sch-al-huda-main',
        driverName: 'Imran Qadir',
        contactNo: '+92 321 8841205',
        transportType: 'SCHOOL_VAN',
        vanType: 'SCHOOL_VAN',
        vanName: 'Suzuki Bolan',
        vehicleNumber: 'KHI-4812',
        routeArea: 'Clifton Block 4 & 7 -> Main Campus',
        monthlySalary: 28000,
        assignedStudentsCount: 2,
        status: 'ACTIVE',
        createdAt: new Date(now - 38 * DAY_MS).toISOString()
    },
    {
        id: 'drv-alhuda-3',
        schoolId: 'sch-al-huda-main',
        driverName: 'Rashid Mehmood',
        contactNo: '+92 333 2194508',
        transportType: 'OUTSOURCED',
        vanType: 'OUTSOURCE_VAN',
        vanName: 'Suzuki Every',
        vehicleNumber: 'KHI-9034',
        routeArea: 'PECHS Block 2 (Parent-Arranged Pick & Drop)',
        monthlySalary: 0,
        assignedStudentsCount: 2,
        status: 'ACTIVE',
        createdAt: new Date(now - 21 * DAY_MS).toISOString()
    },
    {
        id: 'drv-alhuda-4',
        schoolId: 'sch-al-huda-main',
        driverName: 'Shahid Nawaz',
        contactNo: '+92 315 6742390',
        transportType: 'OUTSOURCED',
        vanType: 'OUTSOURCE_VAN',
        vanName: 'Honda BR-V',
        vehicleNumber: 'KHI-6119',
        routeArea: 'Bahadurabad & Tariq Road -> Morning/Afternoon',
        monthlySalary: 0,
        assignedStudentsCount: 0,
        status: 'INACTIVE',
        createdAt: new Date(now - 14 * DAY_MS).toISOString()
    },
    // Korangi Campus (Level 2 Branch - Karachi)
    {
        id: 'drv-korangi-1',
        schoolId: 'sch-al-huda-korangi',
        driverName: 'Tariq Aziz',
        contactNo: '+92 301 9045123',
        transportType: 'SCHOOL_VAN',
        vanType: 'SCHOOL_VAN',
        vanName: 'Toyota HiAce',
        vehicleNumber: 'KHI-5520',
        routeArea: 'Korangi Sector 5 & Landhi -> Branch Gate',
        monthlySalary: 30000,
        assignedStudentsCount: 2,
        status: 'ACTIVE',
        createdAt: new Date(now - 30 * DAY_MS).toISOString()
    },
    {
        id: 'drv-korangi-2',
        schoolId: 'sch-al-huda-korangi',
        driverName: 'Asif Ali',
        contactNo: '+92 345 3187420',
        transportType: 'OUTSOURCED',
        vanType: 'OUTSOURCE_VAN',
        vanName: 'Suzuki Bolan',
        vehicleNumber: 'KHI-3198',
        routeArea: 'Korangi Crossing (Parent-Arranged Van)',
        monthlySalary: 0,
        assignedStudentsCount: 1,
        status: 'ACTIVE',
        createdAt: new Date(now - 12 * DAY_MS).toISOString()
    },
    // Gulshan Campus (Level 2 Branch - Karachi)
    {
        id: 'drv-gulshan-1',
        schoolId: 'sch-al-huda-gulshan',
        driverName: 'Kamran Sheikh',
        contactNo: '+92 300 7721944',
        transportType: 'SCHOOL_VAN',
        vanType: 'SCHOOL_VAN',
        vanName: 'Suzuki Bolan',
        vehicleNumber: 'KHI-8240',
        routeArea: 'Gulshan-e-Iqbal Block 10 & 13D -> Main Gate',
        monthlySalary: 27000,
        assignedStudentsCount: 1,
        status: 'ACTIVE',
        createdAt: new Date(now - 26 * DAY_MS).toISOString()
    },
    {
        id: 'drv-gulshan-2',
        schoolId: 'sch-al-huda-gulshan',
        driverName: 'Waseem Akhtar',
        contactNo: '+92 332 4590811',
        transportType: 'OUTSOURCED',
        vanType: 'OUTSOURCE_VAN',
        vanName: 'Suzuki Every',
        vehicleNumber: 'KHI-2745',
        routeArea: 'Gulistan-e-Johar Block 15 (Outsource Pick & Drop)',
        monthlySalary: 0,
        assignedStudentsCount: 1,
        status: 'ACTIVE',
        createdAt: new Date(now - 9 * DAY_MS).toISOString()
    },
    // Crescent Grammar Academy (Level 1 Main School - Lahore)
    {
        id: 'drv-crescent-1',
        schoolId: 'sch-crescent-main',
        driverName: 'Nadeem Butt',
        contactNo: '+92 322 4891055',
        transportType: 'SCHOOL_VAN',
        vanType: 'SCHOOL_VAN',
        vanName: 'Toyota HiAce',
        vehicleNumber: 'LHR-908',
        routeArea: 'Gulberg III & Model Town -> Main Gate',
        monthlySalary: 34000,
        assignedStudentsCount: 2,
        status: 'ACTIVE',
        createdAt: new Date(now - 19 * DAY_MS).toISOString()
    },
    {
        id: 'drv-crescent-2',
        schoolId: 'sch-crescent-main',
        driverName: 'Farhan Gill',
        contactNo: '+92 300 6123984',
        transportType: 'OUTSOURCED',
        vanType: 'OUTSOURCE_VAN',
        vanName: 'Suzuki Bolan',
        vehicleNumber: 'LHR-4512',
        routeArea: 'Johar Town Block G (Parent-Arranged Van)',
        monthlySalary: 0,
        assignedStudentsCount: 1,
        status: 'ACTIVE',
        createdAt: new Date(now - 7 * DAY_MS).toISOString()
    }
];
const INITIAL_CUSTOM_SUBJECTS_BY_SCHOOL = {};
const INITIAL_FEE_SLIPS = [
    // Al-Huda International School (Level 1 Main School - Karachi)
    {
        id: 'slip-ah-1041',
        slipNumber: 'SLIP-2026-1041',
        schoolId: 'sch-al-huda-main',
        campusName: 'Al-Huda International School',
        studentId: 'child-zainab',
        studentName: 'Zainab Tariq',
        rollNumber: 'AH-2026-0814',
        className: 'Class 7',
        section: 'Section A',
        billingMonth: 'December 2026',
        issueDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-6),
        dueDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(4),
        tuitionFee: 12500,
        transportFee: 3500,
        otherCharges: 1000,
        discount: 0,
        paidAmount: 17000,
        status: 'PAID',
        paymentMethod: 'Bank Transfer',
        remarks: 'Cleared via HBL online transfer · Receipt verified at Accounts Counter.'
    },
    {
        id: 'slip-ah-1035',
        slipNumber: 'SLIP-2026-1035',
        schoolId: 'sch-al-huda-main',
        campusName: 'Al-Huda International School',
        studentId: 'child-zainab',
        studentName: 'Zainab Tariq',
        rollNumber: 'AH-2026-0814',
        className: 'Class 7',
        section: 'Section A',
        billingMonth: 'November 2026',
        issueDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-36),
        dueDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-26),
        tuitionFee: 12500,
        transportFee: 3500,
        otherCharges: 0,
        discount: 0,
        paidAmount: 16000,
        status: 'PAID',
        paymentMethod: 'Bank Transfer',
        remarks: 'November monthly tuition & school van dues settled in full.'
    },
    {
        id: 'slip-ah-1042',
        slipNumber: 'SLIP-2026-1042',
        schoolId: 'sch-al-huda-main',
        campusName: 'Al-Huda International School',
        studentId: 'stu-ah-02',
        studentName: 'Ahmed Raza',
        rollNumber: 'AH-2026-0815',
        className: 'Class 7',
        section: 'Section A',
        billingMonth: 'December 2026',
        issueDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-5),
        dueDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(5),
        tuitionFee: 12500,
        transportFee: 0,
        otherCharges: 1500,
        discount: 0,
        paidAmount: 8000,
        status: 'PARTIAL',
        paymentMethod: 'Cash',
        remarks: 'First installment paid at campus counter; balance due before midterm exam.'
    },
    {
        id: 'slip-ah-1043',
        slipNumber: 'SLIP-2026-1043',
        schoolId: 'sch-al-huda-main',
        campusName: 'Al-Huda International School',
        studentId: 'stu-ah-08',
        studentName: 'Hassan Shah',
        rollNumber: 'AH-2026-0901',
        className: 'Class 9',
        section: 'Section A',
        billingMonth: 'December 2026',
        issueDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-4),
        dueDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(6),
        tuitionFee: 14500,
        transportFee: 3500,
        otherCharges: 2000,
        discount: 1500,
        paidAmount: 0,
        status: 'UNPAID',
        paymentMethod: 'Bank Transfer',
        remarks: 'Includes Matric science practical lab fee and merit scholarship waiver.'
    },
    {
        id: 'slip-ah-1044',
        slipNumber: 'SLIP-2026-1044',
        schoolId: 'sch-al-huda-main',
        campusName: 'Al-Huda International School',
        studentId: 'stu-ah-ey2',
        studentName: 'Anaya Bilal',
        rollNumber: 'AH-2026-0102',
        className: 'Nursery',
        section: 'Section A',
        billingMonth: 'December 2026',
        issueDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-3),
        dueDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(7),
        tuitionFee: 9500,
        transportFee: 0,
        otherCharges: 1000,
        discount: 500,
        paidAmount: 10000,
        status: 'PAID',
        paymentMethod: 'JazzCash / Easypaisa',
        remarks: 'Early Years activity kit included · Sibling concession applied.'
    },
    // Korangi Campus (Level 2 Branch - Karachi)
    {
        id: 'slip-ak-1045',
        slipNumber: 'SLIP-2026-1045',
        schoolId: 'sch-al-huda-korangi',
        campusName: 'Korangi Campus',
        studentId: 'child-hamza',
        studentName: 'Hamza Tariq',
        rollNumber: 'AK-2026-0529',
        className: 'Class 3',
        section: 'Section B',
        billingMonth: 'December 2026',
        issueDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-5),
        dueDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(5),
        tuitionFee: 10500,
        transportFee: 3000,
        otherCharges: 0,
        discount: 0,
        paidAmount: 0,
        status: 'UNPAID',
        paymentMethod: 'Bank Transfer',
        remarks: 'Please pay at Korangi Branch Accounts Office or via Meezan Bank challan.'
    },
    {
        id: 'slip-ak-1046',
        slipNumber: 'SLIP-2026-1046',
        schoolId: 'sch-al-huda-korangi',
        campusName: 'Korangi Campus',
        studentId: 'stu-ak-02',
        studentName: 'Eman Kashif',
        rollNumber: 'AK-2026-0530',
        className: 'Class 3',
        section: 'Section B',
        billingMonth: 'December 2026',
        issueDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-6),
        dueDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(4),
        tuitionFee: 10500,
        transportFee: 0,
        otherCharges: 500,
        discount: 0,
        paidAmount: 11000,
        status: 'PAID',
        paymentMethod: 'Cash',
        remarks: 'Paid in full at Korangi Campus fee desk.'
    },
    {
        id: 'slip-ak-1047',
        slipNumber: 'SLIP-2026-1047',
        schoolId: 'sch-al-huda-korangi',
        campusName: 'Korangi Campus',
        studentId: 'stu-ak-ey1',
        studentName: 'Hoorain Faisal',
        rollNumber: 'AK-2026-0110',
        className: 'Nursery',
        section: 'Section A',
        billingMonth: 'December 2026',
        issueDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-4),
        dueDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(6),
        tuitionFee: 8500,
        transportFee: 0,
        otherCharges: 0,
        discount: 0,
        paidAmount: 5000,
        status: 'PARTIAL',
        paymentMethod: 'JazzCash / Easypaisa',
        remarks: 'Remaining PKR 3,500 scheduled for next week.'
    },
    // Gulshan Campus (Level 2 Branch - Karachi)
    {
        id: 'slip-ag-1048',
        slipNumber: 'SLIP-2026-1048',
        schoolId: 'sch-al-huda-gulshan',
        campusName: 'Gulshan Campus',
        studentId: 'stu-ag-01',
        studentName: 'Daniyal Baig',
        rollNumber: 'AG-2026-0701',
        className: 'Class 7',
        section: 'Section A',
        billingMonth: 'December 2026',
        issueDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-5),
        dueDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(5),
        tuitionFee: 11500,
        transportFee: 3000,
        otherCharges: 0,
        discount: 0,
        paidAmount: 14500,
        status: 'PAID',
        paymentMethod: 'Card',
        remarks: 'Settled via POS terminal at Gulshan Campus reception.'
    },
    {
        id: 'slip-ag-1049',
        slipNumber: 'SLIP-2026-1049',
        schoolId: 'sch-al-huda-gulshan',
        campusName: 'Gulshan Campus',
        studentId: 'stu-ag-02',
        studentName: 'Sanaullah Khan',
        rollNumber: 'AG-2026-0702',
        className: 'Class 7',
        section: 'Section A',
        billingMonth: 'December 2026',
        issueDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-2),
        dueDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(8),
        tuitionFee: 11500,
        transportFee: 0,
        otherCharges: 1000,
        discount: 0,
        paidAmount: 0,
        status: 'UNPAID',
        paymentMethod: 'Bank Transfer',
        remarks: 'Computer lab maintenance fee included for Winter term.'
    },
    // Crescent Grammar Academy (Level 1 Main School - Lahore)
    {
        id: 'slip-cg-1050',
        slipNumber: 'SLIP-2026-1050',
        schoolId: 'sch-crescent-main',
        campusName: 'Crescent Grammar Academy',
        studentId: 'child-amina',
        studentName: 'Amina Tariq',
        rollNumber: 'CG-2026-0912',
        className: 'Class 9',
        section: 'Section C',
        billingMonth: 'December 2026',
        issueDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-6),
        dueDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(4),
        tuitionFee: 15000,
        transportFee: 0,
        otherCharges: 2500,
        discount: 1000,
        paidAmount: 16500,
        status: 'PAID',
        paymentMethod: 'Bank Transfer',
        remarks: 'Includes Matric Physics/Chemistry lab fee & Honor Roll concession.'
    },
    {
        id: 'slip-cg-1051',
        slipNumber: 'SLIP-2026-1051',
        schoolId: 'sch-crescent-main',
        campusName: 'Crescent Grammar Academy',
        studentId: 'stu-cg-02',
        studentName: 'Zaid Cheema',
        rollNumber: 'CG-2026-0913',
        className: 'Class 9',
        section: 'Section C',
        billingMonth: 'December 2026',
        issueDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(-3),
        dueDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["offsetIsoDate"])(7),
        tuitionFee: 15000,
        transportFee: 4000,
        otherCharges: 0,
        discount: 0,
        paidAmount: 10000,
        status: 'PARTIAL',
        paymentMethod: 'Cash',
        remarks: 'Partial payment received; transport & tuition balance pending.'
    }
];
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/lib/payroll-utils.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "PF_QUICK_CALC_PERCENTS",
    ()=>PF_QUICK_CALC_PERCENTS,
    "buildLeaveDeductionKey",
    ()=>buildLeaveDeductionKey,
    "calculateEmployeeUnpaidLeaveDeduction",
    ()=>calculateEmployeeUnpaidLeaveDeduction,
    "calculatePercentageAmount",
    ()=>calculatePercentageAmount,
    "computeDailySalaryReference",
    ()=>computeDailySalaryReference,
    "computeEmployeeCumulativePfLedger",
    ()=>computeEmployeeCumulativePfLedger,
    "formatCommaNumberInput",
    ()=>formatCommaNumberInput,
    "formatLeaveDateRange",
    ()=>formatLeaveDateRange,
    "formatShortDateFromIso",
    ()=>formatShortDateFromIso,
    "getDaysInCalendarMonth",
    ()=>getDaysInCalendarMonth,
    "getEmployeeMonthlyLeaveBreakdown",
    ()=>getEmployeeMonthlyLeaveBreakdown,
    "getKarachiTodayIsoDate",
    ()=>getKarachiTodayIsoDate,
    "getLeaveMonthOverlap",
    ()=>getLeaveMonthOverlap,
    "parseIsoDateParts",
    ()=>parseIsoDateParts,
    "parseMonthNameToIndex",
    ()=>parseMonthNameToIndex,
    "parseNumericAmount",
    ()=>parseNumericAmount,
    "payMonthToKey",
    ()=>payMonthToKey,
    "toMonthKey",
    ()=>toMonthKey
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/types.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/attendance-utils.ts [app-client] (ecmascript)");
;
;
function parseIsoDateParts(isoDate) {
    if (typeof isoDate !== 'string') return null;
    const match = isoDate.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!match) return null;
    const year = parseInt(match[1], 10);
    const month = parseInt(match[2], 10);
    const day = parseInt(match[3], 10);
    if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day) || month < 1 || month > 12 || day < 1 || day > 31) {
        return null;
    }
    return {
        year,
        month,
        day
    };
}
function getDaysInCalendarMonth(monthIndex, year) {
    const safeMonth = Math.min(11, Math.max(0, Math.floor(monthIndex)));
    const safeYear = Number.isFinite(year) ? Math.floor(year) : 2026;
    return new Date(Date.UTC(safeYear, safeMonth + 1, 0)).getUTCDate();
}
function parseMonthNameToIndex(monthName) {
    const normalized = (monthName || '').trim().toLowerCase();
    const idx = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PAYROLL_MONTH_NAMES"].findIndex((m)=>m.toLowerCase() === normalized);
    return idx >= 0 ? idx : 11; // Default December
}
function pad2(n) {
    return String(n).padStart(2, '0');
}
function toIsoDate(year, month1Based, day) {
    return `${year}-${pad2(month1Based)}-${pad2(day)}`;
}
function toUtcDayNumber(year, month1Based, day) {
    return Math.floor(Date.UTC(year, month1Based - 1, day) / 86_400_000);
}
function formatShortDateFromIso(isoDate) {
    const p = parseIsoDateParts(isoDate);
    if (!p) return '—';
    const shortMonth = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PAYROLL_MONTH_NAMES"][p.month - 1]?.slice(0, 3) ?? '';
    return `${p.day} ${shortMonth} ${p.year}`;
}
function formatLeaveDateRange(fromIso, toIso) {
    const startLabel = formatShortDateFromIso(fromIso);
    if (fromIso === toIso) return startLabel;
    return `${startLabel} – ${formatShortDateFromIso(toIso)}`;
}
function getLeaveMonthOverlap(fromDate, toDate, targetYear, targetMonthIndex// 0..11
) {
    const start = parseIsoDateParts(fromDate);
    const end = parseIsoDateParts(toDate);
    if (!start || !end) {
        return {
            days: 0,
            overlapFrom: '',
            overlapTo: '',
            dayKeys: []
        };
    }
    const startDayNum = toUtcDayNumber(start.year, start.month, start.day);
    const endDayNum = toUtcDayNumber(end.year, end.month, end.day);
    if (endDayNum < startDayNum) {
        return {
            days: 0,
            overlapFrom: '',
            overlapTo: '',
            dayKeys: []
        };
    }
    const month1Based = targetMonthIndex + 1;
    const daysInMonth = getDaysInCalendarMonth(targetMonthIndex, targetYear);
    const monthStartNum = toUtcDayNumber(targetYear, month1Based, 1);
    const monthEndNum = toUtcDayNumber(targetYear, month1Based, daysInMonth);
    const clampedStart = Math.max(startDayNum, monthStartNum);
    const clampedEnd = Math.min(endDayNum, monthEndNum);
    if (clampedEnd < clampedStart) {
        return {
            days: 0,
            overlapFrom: '',
            overlapTo: '',
            dayKeys: []
        };
    }
    const dayKeys = [];
    for(let d = clampedStart; d <= clampedEnd; d += 1){
        const dt = new Date(d * 86_400_000);
        dayKeys.push(toIsoDate(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate()));
    }
    return {
        days: dayKeys.length,
        overlapFrom: dayKeys[0],
        overlapTo: dayKeys[dayKeys.length - 1],
        dayKeys
    };
}
function calculateEmployeeUnpaidLeaveDeduction(params) {
    const { month, year: yearStr } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["parsePayMonthParts"])(params.payMonth);
    const monthIndex = parseMonthNameToIndex(month);
    const year = parseInt(yearStr, 10) || 2026;
    const daysInMonth = getDaysInCalendarMonth(monthIndex, year);
    const safeBase = Math.max(0, Math.round(Number(params.baseSalary) || 0));
    const safeMedical = Math.max(0, Math.round(Number(params.medicalAllowance) || 0));
    const safeBonus = Math.max(0, Math.round(Number(params.bonus) || 0));
    const safePf = Math.max(0, Math.round(Number(params.pfDeduction) || 0));
    const safeOtherDeductions = Math.max(0, Math.round(Number(params.otherDeductions) || 0));
    const perDayRate = safeBase > 0 && daysInMonth > 0 ? Math.round(safeBase / daysInMonth) : 0;
    const empNameLower = (params.employeeName ?? '').trim().toLowerCase();
    const seenLeaveIds = new Set();
    const uniqueUnpaidDayKeys = new Set();
    const matchedLeaves = [];
    for (const req of params.leaveRequests){
        if (!req || seenLeaveIds.has(req.id)) continue;
        if (req.schoolId !== params.schoolId) continue;
        if (req.applicantType !== 'EMPLOYEE') continue;
        const idMatches = Boolean(req.applicantId && req.applicantId === params.employeeId);
        const nameFallbackMatches = !req.applicantId && Boolean(empNameLower) && (req.applicantName ?? '').trim().toLowerCase() === empNameLower;
        if (!idMatches && !nameFallbackMatches) continue;
        // Must be Approved AND Unpaid (ignore Pending, Rejected, and Paid leaves)
        if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isLeaveApproved"])(req.status)) continue;
        if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["resolveLeavePayType"])(req.status, req.payType, req.applicantType) !== 'UNPAID') continue;
        const overlap = getLeaveMonthOverlap(req.fromDate, req.toDate, year, monthIndex);
        if (overlap.days <= 0) continue;
        seenLeaveIds.add(req.id);
        for (const dayKey of overlap.dayKeys){
            uniqueUnpaidDayKeys.add(dayKey);
        }
        matchedLeaves.push({
            leaveId: req.id,
            leaveType: req.leaveType,
            fromDate: req.fromDate,
            toDate: req.toDate,
            overlapFrom: overlap.overlapFrom,
            overlapTo: overlap.overlapTo,
            daysInTargetMonth: overlap.days,
            reason: (req.reason || '').trim(),
            reviewNote: (req.reviewNote || '').trim()
        });
    }
    matchedLeaves.sort((a, b)=>a.overlapFrom.localeCompare(b.overlapFrom));
    const unpaidLeaveDays = uniqueUnpaidDayKeys.size;
    const suggestedLeaveDeduction = Math.round(perDayRate * unpaidLeaveDays);
    const appliedLeaveDeduction = params.appliedLeaveDeduction !== undefined ? Math.max(0, Math.round(Number(params.appliedLeaveDeduction) || 0)) : 0;
    const grossEarnings = safeBase + safeMedical + safeBonus;
    const totalDeductions = safePf + appliedLeaveDeduction + safeOtherDeductions;
    const netPayableSalary = Math.max(0, grossEarnings - totalDeductions);
    let unpaidLeaveNote = '';
    if (unpaidLeaveDays > 0 && matchedLeaves.length > 0) {
        const rangeSummary = matchedLeaves.map((l)=>formatLeaveDateRange(l.overlapFrom, l.overlapTo)).join(', ');
        unpaidLeaveNote = `Suggested (Reference): ${unpaidLeaveDays} day(s) approved unpaid leave (${rangeSummary}) @ ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatPKR"])(perDayRate)}/day = ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatPKR"])(suggestedLeaveDeduction)}`;
    }
    return {
        payMonth: `${month} ${year}`,
        monthName: month,
        year,
        monthIndex,
        daysInMonth,
        baseSalary: safeBase,
        medicalAllowance: safeMedical,
        bonus: safeBonus,
        pfDeduction: safePf,
        otherDeductions: safeOtherDeductions,
        grossEarnings,
        totalDeductions,
        perDayRate,
        unpaidLeaveDays,
        suggestedLeaveDeduction,
        unpaidLeaveDeduction: appliedLeaveDeduction,
        netPayableSalary,
        matchedLeaves,
        unpaidLeaveNote
    };
}
const PF_QUICK_CALC_PERCENTS = [
    1,
    2,
    3
];
function calculatePercentageAmount(baseSalary, percent) {
    const safeBase = Math.max(0, Number(baseSalary) || 0);
    const safePercent = Math.max(0, Number(percent) || 0);
    return Math.max(0, Math.round(safeBase * safePercent / 100));
}
function computeEmployeeCumulativePfLedger(employeeId, payrollRecords, options) {
    const empty = {
        employeeId: employeeId || '',
        totalAccumulatedPf: 0,
        paidMonthsPfTotal: 0,
        pendingMonthsPfTotal: 0,
        monthsCount: 0,
        totalSavedMonthsCount: 0,
        pendingSalaryMonths: [],
        pendingSalaryTotal: 0,
        entries: []
    };
    if (!employeeId || !Array.isArray(payrollRecords) || payrollRecords.length === 0) {
        return empty;
    }
    const byMonthKey = new Map();
    for (const item of payrollRecords){
        if (!item || typeof item !== 'object') continue;
        const raw = item;
        const recordEmployeeId = typeof raw.staffId === 'string' ? raw.staffId : typeof raw.driverId === 'string' ? raw.driverId : '';
        if (recordEmployeeId !== employeeId) continue;
        if (options?.schoolId && typeof raw.schoolId === 'string' && raw.schoolId !== options.schoolId) {
            continue;
        }
        const payMonthRaw = typeof raw.payMonth === 'string' ? raw.payMonth.trim() : '';
        const monthKey = payMonthRaw ? payMonthToKey(payMonthRaw) : '';
        if (!monthKey) continue;
        // Support both canonical `pfDeduction` and any legacy `providentFund` field safely
        const rawPf = raw.pfDeduction ?? raw.providentFund ?? 0;
        const pfNumeric = Number(rawPf);
        const pfAmount = Number.isFinite(pfNumeric) ? Math.max(0, Math.round(pfNumeric)) : 0;
        const baseNumeric = Number(raw.baseSalary ?? 0);
        const baseSalary = Number.isFinite(baseNumeric) ? Math.max(0, Math.round(baseNumeric)) : 0;
        const medicalNumeric = Number(raw.medicalAllowance ?? 0);
        const medicalAllowance = Number.isFinite(medicalNumeric) ? Math.max(0, Math.round(medicalNumeric)) : 0;
        const bonusNumeric = Number(raw.bonus ?? 0);
        const bonus = Number.isFinite(bonusNumeric) ? Math.max(0, Math.round(bonusNumeric)) : 0;
        const otherDedNumeric = Number(raw.deductions ?? 0);
        const otherDeductions = Number.isFinite(otherDedNumeric) ? Math.max(0, Math.round(otherDedNumeric)) : 0;
        const leaveDedNumeric = Number(raw.unpaidLeaveDeduction ?? 0);
        const leaveDeduction = Number.isFinite(leaveDedNumeric) ? Math.max(0, Math.round(leaveDedNumeric)) : 0;
        const savedNetNumeric = Number(raw.netSalary);
        const netSalary = raw.netSalary !== undefined && raw.netSalary !== null && Number.isFinite(savedNetNumeric) ? Math.max(0, Math.round(savedNetNumeric)) : Math.max(0, baseSalary + medicalAllowance + bonus - (pfAmount + otherDeductions + leaveDeduction));
        const status = String(raw.status ?? 'PENDING').toUpperCase() === 'PAID' ? 'PAID' : 'PENDING';
        const paidDate = typeof raw.paidAt === 'string' && raw.paidAt.trim() ? raw.paidAt.trim() : typeof raw.paidDate === 'string' && raw.paidDate.trim() ? raw.paidDate.trim() : undefined;
        const remarks = typeof raw.remarks === 'string' && raw.remarks.trim() ? raw.remarks.trim() : undefined;
        const id = typeof raw.id === 'string' && raw.id ? raw.id : `${employeeId}-${monthKey}`;
        byMonthKey.set(monthKey, {
            id,
            monthKey,
            payMonth: payMonthRaw,
            pfAmount,
            baseSalary,
            netSalary,
            status,
            paidDate,
            remarks
        });
    }
    const entries = Array.from(byMonthKey.values()).sort((a, b)=>a.monthKey.localeCompare(b.monthKey));
    let totalAccumulatedPf = 0;
    let paidMonthsPfTotal = 0;
    let pendingMonthsPfTotal = 0;
    let monthsCount = 0;
    let pendingSalaryTotal = 0;
    const pendingSalaryMonths = [];
    for (const entry of entries){
        totalAccumulatedPf += entry.pfAmount;
        if (entry.pfAmount > 0) monthsCount += 1;
        if (entry.status === 'PAID') {
            paidMonthsPfTotal += entry.pfAmount;
        } else {
            pendingMonthsPfTotal += entry.pfAmount;
            pendingSalaryMonths.push(entry);
            pendingSalaryTotal += entry.netSalary;
        }
    }
    return {
        employeeId,
        totalAccumulatedPf: Math.round(totalAccumulatedPf),
        paidMonthsPfTotal: Math.round(paidMonthsPfTotal),
        pendingMonthsPfTotal: Math.round(pendingMonthsPfTotal),
        monthsCount,
        totalSavedMonthsCount: entries.length,
        pendingSalaryMonths,
        pendingSalaryTotal: Math.round(pendingSalaryTotal),
        entries
    };
}
function getKarachiTodayIsoDate(date = new Date()) {
    const formatter = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Karachi',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    });
    const parts = formatter.formatToParts(date);
    const y = parts.find((p)=>p.type === 'year')?.value ?? '2026';
    const m = parts.find((p)=>p.type === 'month')?.value ?? '12';
    const d = parts.find((p)=>p.type === 'day')?.value ?? '01';
    return `${y}-${m}-${d}`;
}
function computeDailySalaryReference(baseSalary, monthKey, referenceTodayIso) {
    const safeBase = Math.max(0, Math.round(Number(baseSalary) || 0));
    const keyMatch = (monthKey || '').trim().match(/^(\d{4})-(\d{2})$/);
    let year = 2026;
    let monthIndex = 11;
    if (keyMatch) {
        year = parseInt(keyMatch[1], 10);
        monthIndex = Math.min(11, Math.max(0, parseInt(keyMatch[2], 10) - 1));
    } else {
        const parsed = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["parsePayMonthParts"])(monthKey);
        monthIndex = parseMonthNameToIndex(parsed.month);
        year = parseInt(parsed.year, 10) || 2026;
    }
    const normalizedMonthKey = `${year}-${pad2(monthIndex + 1)}`;
    const daysInMonth = getDaysInCalendarMonth(monthIndex, year);
    const perDayRate = safeBase > 0 && daysInMonth > 0 ? Math.round(safeBase / daysInMonth) : 0;
    const asOfDateIso = referenceTodayIso && parseIsoDateParts(referenceTodayIso) ? referenceTodayIso.slice(0, 10) : getKarachiTodayIsoDate();
    const todayMonthKey = asOfDateIso.slice(0, 7);
    const todayDay = parseIsoDateParts(asOfDateIso)?.day ?? 1;
    const isPastMonth = normalizedMonthKey < todayMonthKey;
    const isFutureMonth = normalizedMonthKey > todayMonthKey;
    const isCurrentMonth = normalizedMonthKey === todayMonthKey;
    const elapsedDays = isPastMonth ? daysInMonth : isFutureMonth ? 0 : Math.min(daysInMonth, Math.max(0, todayDay));
    const dailyEarnedReference = elapsedDays === daysInMonth ? safeBase : Math.round(perDayRate * elapsedDays);
    return {
        monthKey: normalizedMonthKey,
        daysInMonth,
        perDayRate,
        elapsedDays,
        dailyEarnedReference,
        asOfDateIso,
        isCurrentMonth,
        isPastMonth,
        isFutureMonth
    };
}
function toMonthKey(monthName, year) {
    const monthIndex = parseMonthNameToIndex(monthName);
    const parsedYear = parseInt(String(year), 10) || 2026;
    return `${parsedYear}-${pad2(monthIndex + 1)}`;
}
function payMonthToKey(payMonth) {
    const { month, year } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["parsePayMonthParts"])(payMonth);
    return toMonthKey(month, year);
}
function buildLeaveDeductionKey(schoolId, monthKey, employeeId) {
    return `${schoolId}:${monthKey}:${employeeId}`;
}
function formatCommaNumberInput(value) {
    const digits = String(value ?? '').replace(/\D/g, '');
    if (!digits) return '';
    const num = parseInt(digits, 10);
    if (!Number.isFinite(num)) return '';
    return num.toLocaleString('en-US');
}
function parseNumericAmount(raw) {
    if (typeof raw === 'number') {
        return Number.isFinite(raw) ? Math.max(0, Math.round(raw)) : 0;
    }
    const digits = String(raw ?? '').replace(/\D/g, '');
    if (!digits) return 0;
    const parsed = parseInt(digits, 10);
    return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
}
function getEmployeeMonthlyLeaveBreakdown(staffId, monthKey, leaves, attendanceRecords, baseSalary, options) {
    let year = 2026;
    let monthIndex = 11; // 0-based
    const keyMatch = (monthKey || '').trim().match(/^(\d{4})-(\d{2})$/);
    if (keyMatch) {
        year = parseInt(keyMatch[1], 10);
        const m1 = parseInt(keyMatch[2], 10);
        monthIndex = Math.min(11, Math.max(0, m1 - 1));
    } else {
        const parsed = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["parsePayMonthParts"])(monthKey);
        monthIndex = parseMonthNameToIndex(parsed.month);
        year = parseInt(parsed.year, 10) || 2026;
    }
    const normalizedMonthKey = `${year}-${pad2(monthIndex + 1)}`;
    const monthName = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PAYROLL_MONTH_NAMES"][monthIndex] ?? 'December';
    const daysInCalendarMonth = getDaysInCalendarMonth(monthIndex, year);
    const safeBase = Math.max(0, Math.round(Number(baseSalary) || 0));
    const perDayRate = safeBase > 0 && daysInCalendarMonth > 0 ? Math.round(safeBase / daysInCalendarMonth) : 0;
    const empNameLower = (options?.employeeName ?? '').trim().toLowerCase();
    const seenLeaveIds = new Set();
    const unpaidDayKeys = new Set();
    const paidDayKeys = new Set();
    const pendingDayKeys = new Set();
    const leaveDetails = [];
    for (const req of leaves){
        if (!req || seenLeaveIds.has(req.id)) continue;
        if (options?.schoolId && req.schoolId !== options.schoolId) continue;
        if (req.applicantType !== 'EMPLOYEE') continue;
        const idMatches = Boolean(req.applicantId && req.applicantId === staffId);
        const nameFallbackMatches = !req.applicantId && Boolean(empNameLower) && (req.applicantName ?? '').trim().toLowerCase() === empNameLower;
        if (!idMatches && !nameFallbackMatches) continue;
        let category = null;
        if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isLeaveApproved"])(req.status)) {
            const payType = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["resolveLeavePayType"])(req.status, req.payType, req.applicantType);
            category = payType === 'UNPAID' ? 'Unpaid' : 'Paid';
        } else if (req.status === 'Pending') {
            category = 'Pending';
        } else {
            continue;
        }
        const overlap = getLeaveMonthOverlap(req.fromDate, req.toDate, year, monthIndex);
        if (overlap.days <= 0) continue;
        seenLeaveIds.add(req.id);
        for (const dayKey of overlap.dayKeys){
            if (category === 'Unpaid') {
                unpaidDayKeys.add(dayKey);
            } else if (category === 'Paid') {
                paidDayKeys.add(dayKey);
            } else {
                pendingDayKeys.add(dayKey);
            }
        }
        leaveDetails.push({
            leaveId: req.id,
            leaveType: req.leaveType,
            type: category,
            startDate: overlap.overlapFrom,
            endDate: overlap.overlapTo,
            originalFromDate: req.fromDate,
            originalToDate: req.toDate,
            daysInMonth: overlap.days,
            reason: (req.reason || '').trim(),
            reviewNote: (req.reviewNote || '').trim(),
            status: req.status
        });
    }
    // Deduplicate across categories with priority: Unpaid > Paid > Pending
    for (const dayKey of unpaidDayKeys){
        paidDayKeys.delete(dayKey);
        pendingDayKeys.delete(dayKey);
    }
    for (const dayKey of paidDayKeys){
        pendingDayKeys.delete(dayKey);
    }
    const approvedAllDayKeys = new Set([
        ...unpaidDayKeys,
        ...paidDayKeys
    ]);
    // Distinct absent/off dates from attendance records NOT already covered by an approved leave
    const absentDateSet = new Set();
    for (const rec of attendanceRecords){
        if (!rec || rec.staffId !== staffId) continue;
        if (options?.schoolId && rec.schoolId !== options.schoolId) continue;
        if (rec.status !== 'Absent') continue;
        const parsedDate = parseIsoDateParts(rec.date);
        if (!parsedDate) continue;
        const dateIso = toIsoDate(parsedDate.year, parsedDate.month, parsedDate.day);
        if (!dateIso.startsWith(`${normalizedMonthKey}-`)) continue;
        if (approvedAllDayKeys.has(dateIso)) continue;
        absentDateSet.add(dateIso);
    }
    const shiftStartTime = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeShiftStartTime"])(options?.shiftStartTime);
    const graceMinutes = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeGraceMinutes"])(options?.graceMinutes);
    // Exclude approved leave dates and explicit Absent dates from late counting so no day is double-counted
    const excludedLateDates = new Set([
        ...approvedAllDayKeys,
        ...absentDateSet
    ]);
    const lateSummary = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$attendance$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getEmployeeMonthlyLateSummary"])(staffId, normalizedMonthKey, attendanceRecords, {
        schoolId: options?.schoolId,
        shiftStartTime,
        graceMinutes,
        excludedDates: excludedLateDates
    });
    const absentDates = Array.from(absentDateSet).sort((a, b)=>a.localeCompare(b));
    leaveDetails.sort((a, b)=>a.startDate.localeCompare(b.startDate));
    const paidLeaveDays = paidDayKeys.size;
    const unpaidLeaveDays = unpaidDayKeys.size;
    const pendingLeaveDays = pendingDayKeys.size;
    const absentOffDays = absentDates.length;
    const totalLeaveDays = paidLeaveDays + unpaidLeaveDays;
    const lateConvertedAbsents = lateSummary.lateConvertedAbsents;
    const effectiveReferenceUnpaidDays = unpaidLeaveDays + lateConvertedAbsents;
    const totalOffDays = totalLeaveDays + absentOffDays + lateConvertedAbsents;
    const unpaidLeaveSuggestedAmount = Math.round(perDayRate * unpaidLeaveDays);
    const suggestedLateDeduction = Math.round(perDayRate * lateConvertedAbsents);
    const unpaidDeductionAmount = Math.round(perDayRate * effectiveReferenceUnpaidDays);
    return {
        staffId,
        monthKey: normalizedMonthKey,
        payMonth: `${monthName} ${year}`,
        daysInCalendarMonth,
        perDayRate,
        shiftStartTime,
        graceMinutes,
        totalLeaveDays,
        paidLeaveDays,
        unpaidLeaveDays,
        pendingLeaveDays,
        absentOffDays,
        lateCount: lateSummary.lateCount,
        lateConvertedAbsents,
        remainingLates: lateSummary.remainingLates,
        latesUntilNextAbsent: lateSummary.latesUntilNextAbsent,
        lateDates: lateSummary.lateDates,
        lateDetails: lateSummary.lateDetails,
        effectiveReferenceUnpaidDays,
        totalOffDays,
        leaveDetails,
        absentDates,
        unpaidLeaveSuggestedAmount,
        suggestedLateDeduction,
        suggestedLeaveDeduction: unpaidDeductionAmount,
        unpaidDeductionAmount
    };
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/lib/pdf-utils.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "MAX_HOMEWORK_PDF_BYTES",
    ()=>MAX_HOMEWORK_PDF_BYTES,
    "convertPdfSourceToBlob",
    ()=>convertPdfSourceToBlob,
    "decodePdfSourceToBytes",
    ()=>decodePdfSourceToBytes,
    "formatFileSize",
    ()=>formatFileSize,
    "isDirectViewableUrl",
    ()=>isDirectViewableUrl,
    "isValidPdfDataUrl",
    ()=>isValidPdfDataUrl,
    "loadPdfSourceBytes",
    ()=>loadPdfSourceBytes,
    "validateAndReadPdfFile",
    ()=>validateAndReadPdfFile
]);
const MAX_HOMEWORK_PDF_BYTES = 2 * 1024 * 1024; // 2 MB limit for fast localStorage persistence
function formatFileSize(bytes) {
    if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
    if (bytes < 1024) return `${Math.round(bytes)} B`;
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
    return `${(kb / 1024).toFixed(2)} MB`;
}
function isValidPdfDataUrl(url) {
    return typeof url === 'string' && url.startsWith('data:application/pdf');
}
function validateAndReadPdfFile(file) {
    return new Promise((resolve)=>{
        if (("TURBOPACK compile-time value", "object") === 'undefined' || typeof FileReader === 'undefined') {
            resolve({
                ok: false,
                error: 'PDF file reading is only available in the browser.'
            });
            return;
        }
        const fileName = file.name.trim();
        const hasPdfExtension = fileName.toLowerCase().endsWith('.pdf');
        const hasPdfMime = file.type === 'application/pdf';
        if (!hasPdfExtension && !hasPdfMime) {
            resolve({
                ok: false,
                error: 'Only PDF (.pdf) files are allowed. Please select a valid PDF document.'
            });
            return;
        }
        if (file.size <= 0) {
            resolve({
                ok: false,
                error: 'The selected PDF file appears to be empty.'
            });
            return;
        }
        if (file.size > MAX_HOMEWORK_PDF_BYTES) {
            resolve({
                ok: false,
                error: `PDF exceeds the 2 MB limit (${formatFileSize(file.size)} selected). Please upload a smaller file.`
            });
            return;
        }
        const reader = new FileReader();
        reader.onerror = ()=>{
            resolve({
                ok: false,
                error: 'Unable to read the selected PDF file. Please try again.'
            });
        };
        reader.onload = ()=>{
            const rawResult = typeof reader.result === 'string' ? reader.result : '';
            if (!rawResult.startsWith('data:')) {
                resolve({
                    ok: false,
                    error: 'Could not encode the selected PDF file.'
                });
                return;
            }
            // Normalize MIME header to application/pdf when OS reported generic octet-stream for a .pdf file
            const commaIdx = rawResult.indexOf(',');
            const normalizedDataUrl = rawResult.startsWith('data:application/pdf') ? rawResult : commaIdx !== -1 ? `data:application/pdf;base64,${rawResult.slice(commaIdx + 1)}` : '';
            if (!isValidPdfDataUrl(normalizedDataUrl)) {
                resolve({
                    ok: false,
                    error: 'Invalid PDF format. Please upload a valid .pdf document.'
                });
                return;
            }
            resolve({
                ok: true,
                fileName: hasPdfExtension ? fileName : `${fileName}.pdf`,
                fileSize: file.size,
                dataUrl: normalizedDataUrl
            });
        };
        reader.readAsDataURL(file);
    });
}
function hasPdfSignatureHeader(bytes) {
    // Valid PDFs contain "%PDF-" near the start of the file (within the first 1024 bytes per spec).
    const limit = Math.min(bytes.length, 1024);
    for(let i = 0; i <= limit - 5; i += 1){
        if (bytes[i] === 0x25 && // %
        bytes[i + 1] === 0x50 && // P
        bytes[i + 2] === 0x44 && // D
        bytes[i + 3] === 0x46 && // F
        bytes[i + 4] === 0x2d // -
        ) {
            return true;
        }
    }
    return false;
}
function decodePdfSourceToBytes(source) {
    const raw = (source.dataUrl ?? source.url ?? '').trim();
    if (!raw) {
        return {
            ok: false,
            error: 'No PDF document data was found for this attachment.'
        };
    }
    if (raw.startsWith('blob:')) {
        return {
            ok: false,
            error: 'Direct blob URLs require fetching or passing the underlying PDF data.'
        };
    }
    if (!raw.startsWith('data:')) {
        return {
            ok: false,
            error: 'Unsupported PDF source format. Expected a valid PDF data URL or file blob.'
        };
    }
    const commaIndex = raw.indexOf(',');
    if (commaIndex === -1) {
        return {
            ok: false,
            error: 'The PDF attachment data appears corrupted or incomplete.'
        };
    }
    const header = raw.slice(5, commaIndex).toLowerCase(); // after "data:"
    const mimeType = header.split(';')[0].trim();
    if (mimeType && mimeType !== 'application/pdf' && mimeType !== 'application/octet-stream' && mimeType !== 'application/x-pdf') {
        return {
            ok: false,
            error: `Unsupported attachment format (${mimeType}). Only PDF files can be previewed.`
        };
    }
    const payload = raw.slice(commaIndex + 1);
    if (!payload) {
        return {
            ok: false,
            error: 'The attached PDF payload is empty.'
        };
    }
    try {
        const isBase64 = header.split(';').some((part)=>part.trim() === 'base64');
        let bytes;
        if (isBase64) {
            const cleanedBase64 = payload.replace(/\s+/g, '');
            const decodeBase64 = ("TURBOPACK compile-time value", "object") !== 'undefined' && typeof window.atob === 'function' ? window.atob.bind(window) : atob;
            const binaryString = decodeBase64(cleanedBase64);
            bytes = new Uint8Array(binaryString.length);
            for(let i = 0; i < binaryString.length; i += 1){
                bytes[i] = binaryString.charCodeAt(i);
            }
        } else {
            const decoded = decodeURIComponent(payload);
            bytes = new TextEncoder().encode(decoded);
        }
        if (bytes.byteLength === 0) {
            return {
                ok: false,
                error: 'The decoded PDF document is empty (0 bytes).'
            };
        }
        if (!hasPdfSignatureHeader(bytes)) {
            return {
                ok: false,
                error: 'This file does not appear to be a valid PDF document (missing %PDF header).'
            };
        }
        const pdfBlob = new Blob([
            bytes.buffer.slice(0)
        ], {
            type: 'application/pdf'
        });
        return {
            ok: true,
            bytes,
            blob: pdfBlob,
            byteLength: pdfBlob.size
        };
    } catch  {
        return {
            ok: false,
            error: 'Unable to decode this PDF attachment. The file data may be corrupted.'
        };
    }
}
function convertPdfSourceToBlob(source) {
    if (source.blob instanceof Blob) {
        if (source.blob.size <= 0) {
            return {
                ok: false,
                error: 'The attached PDF file is empty (0 bytes) and cannot be displayed.'
            };
        }
        if (source.blob.type && source.blob.type !== 'application/pdf' && source.blob.type !== 'application/octet-stream') {
            return {
                ok: false,
                error: `Unsupported file type "${source.blob.type}". Only PDF documents can be previewed.`
            };
        }
        const normalizedBlob = source.blob.type === 'application/pdf' ? source.blob : new Blob([
            source.blob
        ], {
            type: 'application/pdf'
        });
        return {
            ok: true,
            blob: normalizedBlob,
            byteLength: normalizedBlob.size
        };
    }
    const decoded = decodePdfSourceToBytes(source);
    if (!decoded.ok) {
        return decoded;
    }
    return {
        ok: true,
        blob: decoded.blob,
        byteLength: decoded.byteLength
    };
}
async function loadPdfSourceBytes(source, signal) {
    if (source.blob instanceof Blob) {
        if (source.blob.size <= 0) {
            return {
                ok: false,
                error: 'The attached PDF file is empty (0 bytes) and cannot be displayed.'
            };
        }
        if (source.blob.type && source.blob.type !== 'application/pdf' && source.blob.type !== 'application/octet-stream') {
            return {
                ok: false,
                error: `Unsupported file type "${source.blob.type}". Only PDF documents can be previewed.`
            };
        }
        try {
            const arrayBuffer = await source.blob.arrayBuffer();
            const bytes = new Uint8Array(arrayBuffer);
            if (bytes.byteLength === 0) {
                return {
                    ok: false,
                    error: 'The attached PDF file is empty (0 bytes) and cannot be displayed.'
                };
            }
            if (!hasPdfSignatureHeader(bytes)) {
                return {
                    ok: false,
                    error: 'This file does not appear to be a valid PDF document (missing %PDF header).'
                };
            }
            const normalizedBlob = source.blob.type === 'application/pdf' ? source.blob : new Blob([
                bytes.buffer.slice(0)
            ], {
                type: 'application/pdf'
            });
            return {
                ok: true,
                bytes,
                blob: normalizedBlob,
                byteLength: normalizedBlob.size
            };
        } catch  {
            return {
                ok: false,
                error: 'Unable to read the attached PDF blob data.'
            };
        }
    }
    if (source.dataUrl || source.url && source.url.trim().startsWith('data:')) {
        return decodePdfSourceToBytes(source);
    }
    if (isDirectViewableUrl(source.url)) {
        try {
            const response = await fetch(source.url.trim(), {
                signal
            });
            if (!response.ok) {
                return {
                    ok: false,
                    error: `Unable to load the PDF file (HTTP ${response.status}).`
                };
            }
            const arrayBuffer = await response.arrayBuffer();
            const bytes = new Uint8Array(arrayBuffer);
            if (bytes.byteLength === 0) {
                return {
                    ok: false,
                    error: 'The loaded PDF document is empty (0 bytes).'
                };
            }
            if (!hasPdfSignatureHeader(bytes)) {
                return {
                    ok: false,
                    error: 'The loaded resource does not appear to be a valid PDF document.'
                };
            }
            const pdfBlob = new Blob([
                bytes.buffer.slice(0)
            ], {
                type: 'application/pdf'
            });
            return {
                ok: true,
                bytes,
                blob: pdfBlob,
                byteLength: pdfBlob.size
            };
        } catch (err) {
            if (err instanceof DOMException && err.name === 'AbortError') {
                return {
                    ok: false,
                    error: 'PDF loading was cancelled.'
                };
            }
            return {
                ok: false,
                error: 'Unable to load the PDF inline due to network or cross-origin restrictions.'
            };
        }
    }
    return {
        ok: false,
        error: 'The attached PDF file is missing or uses an unsupported format.'
    };
}
function isDirectViewableUrl(url) {
    if (typeof url !== 'string') return false;
    const trimmed = url.trim();
    return trimmed.startsWith('blob:') || trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/');
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/lib/subscription-utils.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "DEFAULT_PLATFORM_PAYMENT_ACCOUNTS",
    ()=>DEFAULT_PLATFORM_PAYMENT_ACCOUNTS,
    "MAX_PAYMENT_PROOF_BYTES",
    ()=>MAX_PAYMENT_PROOF_BYTES,
    "computeExtendedSubscriptionExpiryIso",
    ()=>computeExtendedSubscriptionExpiryIso,
    "estimateDataUrlByteSize",
    ()=>estimateDataUrlByteSize,
    "generateSubscriptionRef",
    ()=>generateSubscriptionRef,
    "hydratePlatformPaymentAccounts",
    ()=>hydratePlatformPaymentAccounts,
    "normalizeTenantPaymentMethod",
    ()=>normalizeTenantPaymentMethod,
    "normalizeTenantPaymentStatus",
    ()=>normalizeTenantPaymentStatus,
    "validatePaymentProofDataUrl",
    ()=>validatePaymentProofDataUrl,
    "validatePlatformPaymentAccounts",
    ()=>validatePlatformPaymentAccounts
]);
const MAX_PAYMENT_PROOF_BYTES = Math.round(1.5 * 1024 * 1024); // 1.5 MB
const ALLOWED_PROOF_DATA_URL_PREFIXES = [
    'data:image/png;base64,',
    'data:image/jpeg;base64,',
    'data:image/jpg;base64,',
    'data:image/webp;base64,',
    'data:application/pdf;base64,'
];
const DEFAULT_PLATFORM_PAYMENT_ACCOUNTS = {
    bank: {
        bankName: 'Meezan Bank Limited',
        accountTitle: 'Identity Technologies (Pvt.) Ltd.',
        accountNumber: '0109-0104827391',
        iban: 'PK36MEZN0001090104827391',
        branch: 'Clifton Block 4 Branch, Karachi',
        isEnabled: true
    },
    jazzCash: {
        accountTitle: 'Identity Platform Billing',
        mobileNumber: '0301-8249102',
        instructions: 'Send PKR subscription fee via JazzCash App or *786# and share the 12-digit TID.',
        isEnabled: true
    },
    easyPaisa: {
        accountTitle: 'Identity Platform Billing',
        mobileNumber: '0345-8249102',
        instructions: 'Send PKR subscription fee via EasyPaisa App and enter the Transaction ID (TID).',
        isEnabled: true
    }
};
function hydratePlatformPaymentAccounts(raw) {
    const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const bankRaw = source.bank && typeof source.bank === 'object' ? source.bank : {};
    const jazzRaw = source.jazzCash && typeof source.jazzCash === 'object' ? source.jazzCash : {};
    const easyRaw = source.easyPaisa && typeof source.easyPaisa === 'object' ? source.easyPaisa : {};
    const def = DEFAULT_PLATFORM_PAYMENT_ACCOUNTS;
    return {
        bank: {
            bankName: typeof bankRaw.bankName === 'string' ? bankRaw.bankName : def.bank.bankName,
            accountTitle: typeof bankRaw.accountTitle === 'string' ? bankRaw.accountTitle : def.bank.accountTitle,
            accountNumber: typeof bankRaw.accountNumber === 'string' ? bankRaw.accountNumber : def.bank.accountNumber,
            iban: typeof bankRaw.iban === 'string' ? bankRaw.iban : def.bank.iban,
            branch: typeof bankRaw.branch === 'string' ? bankRaw.branch : def.bank.branch,
            isEnabled: typeof bankRaw.isEnabled === 'boolean' ? bankRaw.isEnabled : def.bank.isEnabled
        },
        jazzCash: {
            accountTitle: typeof jazzRaw.accountTitle === 'string' ? jazzRaw.accountTitle : def.jazzCash.accountTitle,
            mobileNumber: typeof jazzRaw.mobileNumber === 'string' ? jazzRaw.mobileNumber : def.jazzCash.mobileNumber,
            instructions: typeof jazzRaw.instructions === 'string' ? jazzRaw.instructions : def.jazzCash.instructions,
            isEnabled: typeof jazzRaw.isEnabled === 'boolean' ? jazzRaw.isEnabled : def.jazzCash.isEnabled
        },
        easyPaisa: {
            accountTitle: typeof easyRaw.accountTitle === 'string' ? easyRaw.accountTitle : def.easyPaisa.accountTitle,
            mobileNumber: typeof easyRaw.mobileNumber === 'string' ? easyRaw.mobileNumber : def.easyPaisa.mobileNumber,
            instructions: typeof easyRaw.instructions === 'string' ? easyRaw.instructions : def.easyPaisa.instructions,
            isEnabled: typeof easyRaw.isEnabled === 'boolean' ? easyRaw.isEnabled : def.easyPaisa.isEnabled
        }
    };
}
function validatePlatformPaymentAccounts(accounts) {
    const normalized = {
        bank: {
            bankName: (accounts.bank?.bankName ?? '').trim(),
            accountTitle: (accounts.bank?.accountTitle ?? '').trim(),
            accountNumber: (accounts.bank?.accountNumber ?? '').trim(),
            iban: (accounts.bank?.iban ?? '').trim().replace(/\s+/g, '').toUpperCase(),
            branch: (accounts.bank?.branch ?? '').trim(),
            isEnabled: Boolean(accounts.bank?.isEnabled)
        },
        jazzCash: {
            accountTitle: (accounts.jazzCash?.accountTitle ?? '').trim(),
            mobileNumber: (accounts.jazzCash?.mobileNumber ?? '').trim(),
            instructions: (accounts.jazzCash?.instructions ?? '').trim(),
            isEnabled: Boolean(accounts.jazzCash?.isEnabled)
        },
        easyPaisa: {
            accountTitle: (accounts.easyPaisa?.accountTitle ?? '').trim(),
            mobileNumber: (accounts.easyPaisa?.mobileNumber ?? '').trim(),
            instructions: (accounts.easyPaisa?.instructions ?? '').trim(),
            isEnabled: Boolean(accounts.easyPaisa?.isEnabled)
        }
    };
    const errors = {};
    const fieldErrors = {};
    if (!normalized.bank.isEnabled && !normalized.jazzCash.isEnabled && !normalized.easyPaisa.isEnabled) {
        errors.general = 'Enable at least one receiving payment method (Bank Transfer, JazzCash, or EasyPaisa).';
    }
    if (normalized.bank.isEnabled) {
        if (!normalized.bank.bankName) {
            fieldErrors['bank.bankName'] = 'Bank name is required.';
        }
        if (!normalized.bank.accountTitle) {
            fieldErrors['bank.accountTitle'] = 'Account title is required.';
        }
        if (!normalized.bank.accountNumber) {
            fieldErrors['bank.accountNumber'] = 'Account number is required.';
        }
        if (!normalized.bank.iban) {
            fieldErrors['bank.iban'] = 'IBAN is required.';
        } else if (normalized.bank.iban.length < 15) {
            fieldErrors['bank.iban'] = 'Enter a valid IBAN (at least 15 characters).';
        }
        if (!normalized.bank.branch) {
            fieldErrors['bank.branch'] = 'Branch name / city is required.';
        }
        if (fieldErrors['bank.bankName'] || fieldErrors['bank.accountTitle'] || fieldErrors['bank.accountNumber'] || fieldErrors['bank.iban'] || fieldErrors['bank.branch']) {
            errors.bank = 'Complete all required Bank Transfer / IBAN fields before saving.';
        }
    }
    if (normalized.jazzCash.isEnabled) {
        if (!normalized.jazzCash.accountTitle) {
            fieldErrors['jazzCash.accountTitle'] = 'JazzCash account title is required.';
        }
        if (!normalized.jazzCash.mobileNumber) {
            fieldErrors['jazzCash.mobileNumber'] = 'JazzCash mobile number is required.';
        } else if (normalized.jazzCash.mobileNumber.replace(/\D/g, '').length < 10) {
            fieldErrors['jazzCash.mobileNumber'] = 'Enter a valid mobile number (10+ digits).';
        }
        if (fieldErrors['jazzCash.accountTitle'] || fieldErrors['jazzCash.mobileNumber']) {
            errors.jazzCash = 'Complete all required JazzCash fields before saving.';
        }
    }
    if (normalized.easyPaisa.isEnabled) {
        if (!normalized.easyPaisa.accountTitle) {
            fieldErrors['easyPaisa.accountTitle'] = 'EasyPaisa account title is required.';
        }
        if (!normalized.easyPaisa.mobileNumber) {
            fieldErrors['easyPaisa.mobileNumber'] = 'EasyPaisa mobile number is required.';
        } else if (normalized.easyPaisa.mobileNumber.replace(/\D/g, '').length < 10) {
            fieldErrors['easyPaisa.mobileNumber'] = 'Enter a valid mobile number (10+ digits).';
        }
        if (fieldErrors['easyPaisa.accountTitle'] || fieldErrors['easyPaisa.mobileNumber']) {
            errors.easyPaisa = 'Complete all required EasyPaisa fields before saving.';
        }
    }
    return {
        ok: Object.keys(errors).length === 0 && Object.keys(fieldErrors).length === 0,
        errors,
        fieldErrors,
        normalized
    };
}
function generateSubscriptionRef(existingPayments = [], dateInput) {
    const parsedDate = dateInput instanceof Date ? dateInput : typeof dateInput === 'string' && dateInput.trim() ? new Date(dateInput) : new Date();
    const year = Number.isNaN(parsedDate.getTime()) ? new Date().getFullYear() : parsedDate.getFullYear();
    const prefix = `SUB-${year}-`;
    let maxSeq = 0;
    for (const pay of existingPayments){
        for (const candidate of [
            pay.referenceCode,
            pay.referenceNo
        ]){
            if (typeof candidate !== 'string') continue;
            const trimmed = candidate.trim().toUpperCase();
            if (trimmed.startsWith(prefix)) {
                const suffix = Number.parseInt(trimmed.slice(prefix.length), 10);
                if (Number.isFinite(suffix) && suffix > maxSeq) {
                    maxSeq = suffix;
                }
            }
        }
    }
    return `${prefix}${String(maxSeq + 1).padStart(4, '0')}`;
}
function normalizeTenantPaymentStatus(raw) {
    if (raw === 'Pending' || raw === 'pending') return 'Pending';
    if (raw === 'Rejected' || raw === 'rejected') return 'Rejected';
    return 'Paid';
}
function normalizeTenantPaymentMethod(raw) {
    switch(raw){
        case 'Bank Transfer':
        case 'JazzCash':
        case 'EasyPaisa':
        case 'Card / Online':
        case 'Cash':
        case 'Cheque':
            return raw;
        default:
            return 'Bank Transfer';
    }
}
function estimateDataUrlByteSize(dataUrl) {
    const commaIdx = dataUrl.indexOf(',');
    if (commaIdx === -1) return dataUrl.length;
    const base64 = dataUrl.slice(commaIdx + 1).replace(/\s+/g, '');
    const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
    return Math.max(0, Math.floor(base64.length * 3 / 4) - padding);
}
function validatePaymentProofDataUrl(dataUrl) {
    if (!dataUrl || !dataUrl.trim()) {
        return {
            ok: true
        };
    }
    const trimmed = dataUrl.trim();
    const hasAllowedMime = ALLOWED_PROOF_DATA_URL_PREFIXES.some((prefix)=>trimmed.toLowerCase().startsWith(prefix));
    if (!hasAllowedMime) {
        return {
            ok: false,
            error: 'Payment proof must be a PNG, JPG, WEBP image or PDF document.'
        };
    }
    const byteSize = estimateDataUrlByteSize(trimmed);
    if (byteSize > MAX_PAYMENT_PROOF_BYTES) {
        return {
            ok: false,
            error: 'Payment proof exceeds the maximum allowed size of 1.5 MB.'
        };
    }
    return {
        ok: true
    };
}
function computeExtendedSubscriptionExpiryIso(currentExpiryIso, billingCycle, nowMs = Date.now()) {
    const existingMs = currentExpiryIso ? new Date(currentExpiryIso).getTime() : 0;
    const baseMs = Number.isFinite(existingMs) && existingMs > nowMs ? existingMs : nowMs;
    const nextDate = new Date(baseMs);
    if (billingCycle === 'yearly') {
        nextDate.setFullYear(nextDate.getFullYear() + 1);
    } else {
        nextDate.setMonth(nextDate.getMonth() + 1);
    }
    return nextDate.toISOString();
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/lib/transport-utils.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "formatClassSectionBreakdown",
    ()=>formatClassSectionBreakdown,
    "formatCompactClassSection",
    ()=>formatCompactClassSection,
    "getDriverBreakdownForStudents",
    ()=>getDriverBreakdownForStudents,
    "getScopedDriversForRole",
    ()=>getScopedDriversForRole,
    "getTeacherScopedDriverEntries",
    ()=>getTeacherScopedDriverEntries
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/types.ts [app-client] (ecmascript)");
;
function formatCompactClassSection(className, section) {
    const cleanClass = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(className);
    const rawSection = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeSectionName"])(section ?? '');
    if (!rawSection) return cleanClass;
    const compactSection = rawSection.replace(/^section\s+/i, '').trim();
    return compactSection ? `${cleanClass}-${compactSection}` : cleanClass;
}
function getDriverBreakdownForStudents(students) {
    const groups = new Map();
    for (const stu of students){
        const className = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeClassLabel"])(stu.className);
        const section = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeSectionName"])(stu.section);
        const key = `${className.toLowerCase()}::${section.toLowerCase()}`;
        const existing = groups.get(key);
        if (existing) {
            existing.count += 1;
        } else {
            groups.set(key, {
                className,
                section,
                shortLabel: formatCompactClassSection(className, section),
                count: 1
            });
        }
    }
    return Array.from(groups.values()).sort((a, b)=>{
        const classCmp = a.className.localeCompare(b.className, undefined, {
            numeric: true
        });
        if (classCmp !== 0) return classCmp;
        return a.section.localeCompare(b.section, undefined, {
            numeric: true
        });
    });
}
function formatClassSectionBreakdown(breakdown) {
    if (breakdown.length === 0) return '';
    return breakdown.map((item)=>`${item.shortLabel} (${item.count} student${item.count === 1 ? '' : 's'})`).join(', ');
}
function getTeacherScopedDriverEntries(params) {
    const { schoolId, teacher, drivers, students } = params;
    if (!teacher || teacher.schoolId !== schoolId) return [];
    const driverById = new Map();
    for (const drv of drivers){
        if (drv.schoolId === schoolId) {
            driverById.set(drv.id, drv);
        }
    }
    // Deduplicate by driver ID while collecting ONLY the teacher's assigned-class students
    const studentsByDriverId = new Map();
    const seenStudentIds = new Set();
    for (const stu of students){
        if (stu.schoolId !== schoolId) continue;
        if (!stu.assignedDriverId) continue;
        if (seenStudentIds.has(stu.id)) continue;
        if (!driverById.has(stu.assignedDriverId)) continue;
        if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isStudentAssignedToTeacher"])(stu, teacher)) continue;
        seenStudentIds.add(stu.id);
        const list = studentsByDriverId.get(stu.assignedDriverId);
        if (list) {
            list.push(stu);
        } else {
            studentsByDriverId.set(stu.assignedDriverId, [
                stu
            ]);
        }
    }
    const entries = [];
    for (const [driverId, matchedStudents] of studentsByDriverId.entries()){
        const driver = driverById.get(driverId);
        if (!driver || matchedStudents.length === 0) continue;
        const sortedStudents = [
            ...matchedStudents
        ].sort((a, b)=>a.name.localeCompare(b.name));
        const breakdown = getDriverBreakdownForStudents(sortedStudents);
        entries.push({
            driver,
            students: sortedStudents,
            totalStudents: sortedStudents.length,
            breakdown,
            breakdownLabel: formatClassSectionBreakdown(breakdown)
        });
    }
    return entries.sort((a, b)=>a.driver.driverName.localeCompare(b.driver.driverName));
}
function getScopedDriversForRole(params) {
    const { role, schoolId, drivers, students, teacher, parentStudentId, parentRollNumber } = params;
    const campusDrivers = drivers.filter((d)=>d.schoolId === schoolId);
    if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isAdminRole"])(role)) {
        return campusDrivers;
    }
    if (role === 'TEACHER') {
        return getTeacherScopedDriverEntries({
            schoolId,
            teacher,
            drivers: campusDrivers,
            students
        }).map((entry)=>entry.driver);
    }
    if (role === 'STUDENT_PARENT') {
        const normalizedRoll = (parentRollNumber ?? '').trim().toLowerCase();
        const matchedStudent = students.find((stu)=>{
            if (stu.schoolId !== schoolId) return false;
            if (parentStudentId && stu.id === parentStudentId) return true;
            if (normalizedRoll && stu.admissionNo.trim().toLowerCase() === normalizedRoll) return true;
            return false;
        });
        if (!matchedStudent?.assignedDriverId) return [];
        const assigned = campusDrivers.find((d)=>d.id === matchedStudent.assignedDriverId);
        return assigned ? [
            assigned
        ] : [];
    }
    return [];
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/lib/types.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "ACADEMIC_SUBJECTS",
    ()=>ACADEMIC_SUBJECTS,
    "ALL_CLASS_OPTIONS",
    ()=>ALL_CLASS_OPTIONS,
    "ASSOCIATE_BILLING_PERMISSION_KEYS",
    ()=>ASSOCIATE_BILLING_PERMISSION_KEYS,
    "ASSOCIATE_CAMPUS_PERMISSION_KEYS",
    ()=>ASSOCIATE_CAMPUS_PERMISSION_KEYS,
    "ASSOCIATE_PERMISSION_KEY_SET",
    ()=>ASSOCIATE_PERMISSION_KEY_SET,
    "ASSOCIATE_PERMISSION_MODULES",
    ()=>ASSOCIATE_PERMISSION_MODULES,
    "CALENDAR_CATEGORIES",
    ()=>CALENDAR_CATEGORIES,
    "CANONICAL_CLASSES",
    ()=>CANONICAL_CLASSES,
    "CANONICAL_SECTIONS",
    ()=>CANONICAL_SECTIONS,
    "CLASS_OPTION_GROUPS",
    ()=>CLASS_OPTION_GROUPS,
    "DEFAULT_CLASS_OPTION",
    ()=>DEFAULT_CLASS_OPTION,
    "DEFAULT_CLASS_SECTIONS",
    ()=>DEFAULT_CLASS_SECTIONS,
    "DEFAULT_DEMO_PASSWORD",
    ()=>DEFAULT_DEMO_PASSWORD,
    "DEFAULT_PAYROLL_MONTH",
    ()=>DEFAULT_PAYROLL_MONTH,
    "DEFAULT_STAFF_ROLES",
    ()=>DEFAULT_STAFF_ROLES,
    "DEFAULT_SUBJECTS",
    ()=>DEFAULT_SUBJECTS,
    "DRIVER_ALLOWED_ROUTE_PREFIXES",
    ()=>DRIVER_ALLOWED_ROUTE_PREFIXES,
    "EARLY_YEARS_CLASS_OPTIONS",
    ()=>EARLY_YEARS_CLASS_OPTIONS,
    "EXAM_NAMES",
    ()=>EXAM_NAMES,
    "FEE_BILLING_MONTH_PRESETS",
    ()=>FEE_BILLING_MONTH_PRESETS,
    "FEE_SLIP_PAYMENT_METHODS",
    ()=>FEE_SLIP_PAYMENT_METHODS,
    "LESSON_PLAN_CLASS_OPTIONS",
    ()=>LESSON_PLAN_CLASS_OPTIONS,
    "LESSON_PLAN_SECTION_OPTIONS",
    ()=>LESSON_PLAN_SECTION_OPTIONS,
    "LESSON_PLAN_STATUSES",
    ()=>LESSON_PLAN_STATUSES,
    "MIDDLE_CLASS_OPTIONS",
    ()=>MIDDLE_CLASS_OPTIONS,
    "PAYROLL_MONTH_NAMES",
    ()=>PAYROLL_MONTH_NAMES,
    "PAYROLL_YEAR_OPTIONS",
    ()=>PAYROLL_YEAR_OPTIONS,
    "PLATFORM_MODULES",
    ()=>PLATFORM_MODULES,
    "PRIMARY_CLASS_OPTIONS",
    ()=>PRIMARY_CLASS_OPTIONS,
    "PROTECTED_SYSTEM_STAFF_ROLES",
    ()=>PROTECTED_SYSTEM_STAFF_ROLES,
    "ROLE_META",
    ()=>ROLE_META,
    "SECONDARY_CLASS_OPTIONS",
    ()=>SECONDARY_CLASS_OPTIONS,
    "STANDARD_SECTIONS",
    ()=>STANDARD_SECTIONS,
    "STUDENT_GRADE_OPTIONS",
    ()=>STUDENT_GRADE_OPTIONS,
    "STUDENT_SECTION_OPTIONS",
    ()=>STUDENT_SECTION_OPTIONS,
    "SUBSCRIPTION_PLANS",
    ()=>SUBSCRIPTION_PLANS,
    "VAN_NAME_PRESETS",
    ()=>VAN_NAME_PRESETS,
    "VOUCHER_COPY_LABELS",
    ()=>VOUCHER_COPY_LABELS,
    "buildPayMonthLabel",
    ()=>buildPayMonthLabel,
    "calculateFeeSlipTotals",
    ()=>calculateFeeSlipTotals,
    "calculateInclusiveDays",
    ()=>calculateInclusiveDays,
    "canCreateBranch",
    ()=>canCreateBranch,
    "canCreateLessonPlans",
    ()=>canCreateLessonPlans,
    "canEditLessonPlan",
    ()=>canEditLessonPlan,
    "canManageLessonPlans",
    ()=>canManageLessonPlans,
    "canManageSections",
    ()=>canManageSections,
    "canManageStaffRoles",
    ()=>canManageStaffRoles,
    "canViewFinancials",
    ()=>canViewFinancials,
    "canViewSubscriptionBanner",
    ()=>canViewSubscriptionBanner,
    "computeGradeFromPercentage",
    ()=>computeGradeFromPercentage,
    "computePayslipNetPayable",
    ()=>computePayslipNetPayable,
    "createDefaultBankAccountSettings",
    ()=>createDefaultBankAccountSettings,
    "createDefaultLateFeePolicy",
    ()=>createDefaultLateFeePolicy,
    "formatDriverSelectOption",
    ()=>formatDriverSelectOption,
    "formatIsoDateReadable",
    ()=>formatIsoDateReadable,
    "formatNumber",
    ()=>formatNumber,
    "formatOrdinalDay",
    ()=>formatOrdinalDay,
    "formatPKR",
    ()=>formatPKR,
    "formatShortDate",
    ()=>formatShortDate,
    "generateRandomStudentPassword",
    ()=>generateRandomStudentPassword,
    "generateUniqueStudentRollNumber",
    ()=>generateUniqueStudentRollNumber,
    "getAssociateFirstAllowedRoute",
    ()=>getAssociateFirstAllowedRoute,
    "getAssociatePermissionLabel",
    ()=>getAssociatePermissionLabel,
    "getChildBranches",
    ()=>getChildBranches,
    "getCountdownParts",
    ()=>getCountdownParts,
    "getDateDayOfMonth",
    ()=>getDateDayOfMonth,
    "getDefaultStaffSalary",
    ()=>getDefaultStaffSalary,
    "getDefaultStudentMonthlyFee",
    ()=>getDefaultStudentMonthlyFee,
    "getDriverTransportLabel",
    ()=>getDriverTransportLabel,
    "getEffectiveMonthlyFee",
    ()=>getEffectiveMonthlyFee,
    "getExtraChargesTotal",
    ()=>getExtraChargesTotal,
    "getLeaveDisplayBadge",
    ()=>getLeaveDisplayBadge,
    "getMaxFeeSlipSequence",
    ()=>getMaxFeeSlipSequence,
    "getParentSchool",
    ()=>getParentSchool,
    "getPlanStudentCap",
    ()=>getPlanStudentCap,
    "getRoutePermissionRequirement",
    ()=>getRoutePermissionRequirement,
    "getSchoolAccessBlockStatus",
    ()=>getSchoolAccessBlockStatus,
    "getSchoolBranchAllowance",
    ()=>getSchoolBranchAllowance,
    "getSchoolEmailDomain",
    ()=>getSchoolEmailDomain,
    "getStudentContactPhone",
    ()=>getStudentContactPhone,
    "getStudentFatherName",
    ()=>getStudentFatherName,
    "getSystemRoleDisplayLabel",
    ()=>getSystemRoleDisplayLabel,
    "getTodayIsoDate",
    ()=>getTodayIsoDate,
    "getTrialDaysRemaining",
    ()=>getTrialDaysRemaining,
    "getUserDisplayRoleLabel",
    ()=>getUserDisplayRoleLabel,
    "hasAnyAssociateBillingPermission",
    ()=>hasAnyAssociateBillingPermission,
    "hasAnyAssociateCampusPermission",
    ()=>hasAnyAssociateCampusPermission,
    "hasAssociatePermission",
    ()=>hasAssociatePermission,
    "isAdminRole",
    ()=>isAdminRole,
    "isBankAccountConfigured",
    ()=>isBankAccountConfigured,
    "isDriverAllowedPath",
    ()=>isDriverAllowedPath,
    "isDriverRoleTitle",
    ()=>isDriverRoleTitle,
    "isDriverStaffRecord",
    ()=>isDriverStaffRecord,
    "isEligibleForDriverPayslip",
    ()=>isEligibleForDriverPayslip,
    "isLeaveApproved",
    ()=>isLeaveApproved,
    "isMainSchool",
    ()=>isMainSchool,
    "isPastLateFeeGracePeriod",
    ()=>isPastLateFeeGracePeriod,
    "isPrincipalOwnerStaffRecord",
    ()=>isPrincipalOwnerStaffRecord,
    "isProtectedStaffRole",
    ()=>isProtectedStaffRole,
    "isRestrictedZeroBranchPlan",
    ()=>isRestrictedZeroBranchPlan,
    "isSchoolAccessBlocked",
    ()=>isSchoolAccessBlocked,
    "isStudentAssignedToTeacher",
    ()=>isStudentAssignedToTeacher,
    "isTeacherLessonPlanOwner",
    ()=>isTeacherLessonPlanOwner,
    "normalizeAssignedClasses",
    ()=>normalizeAssignedClasses,
    "normalizeAssignedSections",
    ()=>normalizeAssignedSections,
    "normalizeAssociatePermissions",
    ()=>normalizeAssociatePermissions,
    "normalizeBankAccountInfo",
    ()=>normalizeBankAccountInfo,
    "normalizeBankAccountSettings",
    ()=>normalizeBankAccountSettings,
    "normalizeClassLabel",
    ()=>normalizeClassLabel,
    "normalizeDriverTransportType",
    ()=>normalizeDriverTransportType,
    "normalizeExtraCharges",
    ()=>normalizeExtraCharges,
    "normalizeLateFeePolicy",
    ()=>normalizeLateFeePolicy,
    "normalizeLegacyGradeText",
    ()=>normalizeLegacyGradeText,
    "normalizePlanBranchLimits",
    ()=>normalizePlanBranchLimits,
    "normalizeSectionName",
    ()=>normalizeSectionName,
    "normalizeStaffRoleName",
    ()=>normalizeStaffRoleName,
    "offsetIsoDate",
    ()=>offsetIsoDate,
    "parsePayMonthParts",
    ()=>parsePayMonthParts,
    "resolveActiveBankAccounts",
    ()=>resolveActiveBankAccounts,
    "resolveFeeSlipPaymentState",
    ()=>resolveFeeSlipPaymentState,
    "resolveLateFeeAmount",
    ()=>resolveLateFeeAmount,
    "resolveLeavePayType",
    ()=>resolveLeavePayType,
    "resolveLessonPlanClassGroup",
    ()=>resolveLessonPlanClassGroup,
    "resolveSchoolPlan",
    ()=>resolveSchoolPlan,
    "resolveVoucherAfterDueDateLateFee",
    ()=>resolveVoucherAfterDueDateLateFee,
    "slugifySchoolCode",
    ()=>slugifySchoolCode,
    "sortSectionLabels",
    ()=>sortSectionLabels,
    "sortStaffRoleLabels",
    ()=>sortStaffRoleLabels,
    "suggestNextAdmissionNo",
    ()=>suggestNextAdmissionNo,
    "suggestNextFeeSlipNumber",
    ()=>suggestNextFeeSlipNumber,
    "suggestNextSectionName",
    ()=>suggestNextSectionName,
    "suggestStudentLoginId",
    ()=>suggestStudentLoginId,
    "toLegacyVanType",
    ()=>toLegacyVanType
]);
function canViewFinancials(role) {
    return role === 'SUPER_ADMIN' || role === 'SCHOOL_ADMIN';
}
function isAdminRole(role) {
    return role === 'SUPER_ADMIN' || role === 'SCHOOL_ADMIN' || role === 'STAFF_ADMIN';
}
function canManageSections(role) {
    return role === 'SUPER_ADMIN' || role === 'SCHOOL_ADMIN' || role === 'STAFF_ADMIN';
}
function canManageStaffRoles(role) {
    return role === 'SUPER_ADMIN' || role === 'SCHOOL_ADMIN' || role === 'STAFF_ADMIN';
}
function canManageLessonPlans(role) {
    return role === 'SUPER_ADMIN' || role === 'SCHOOL_ADMIN';
}
function canCreateLessonPlans(role) {
    return role === 'SUPER_ADMIN' || role === 'SCHOOL_ADMIN' || role === 'TEACHER';
}
function canViewSubscriptionBanner(role, options) {
    if (role === 'SCHOOL_ADMIN') return true;
    if (role === 'SUPER_ADMIN') return true;
    if (role === 'STAFF_ADMIN') return Boolean(options?.allowStaffAdmin);
    return false;
}
const DEFAULT_DEMO_PASSWORD = 'demo123';
const PLATFORM_MODULES = [
    {
        id: 'students',
        label: 'Student Directory & Enrollment',
        description: 'Admission profiles, student portal credentials & capacity tracking',
        group: 'Academics & Portal',
        alwaysUnlocked: true
    },
    {
        id: 'student-attendance',
        label: 'Student Attendance',
        description: 'Daily section roll calls, late/leave logs & student portal sync',
        group: 'Academics & Portal',
        alwaysUnlocked: true
    },
    {
        id: 'marks',
        label: 'Marks & Gradebook',
        description: 'Exam scoring sheets, grade computation & published report cards',
        group: 'Academics & Portal'
    },
    {
        id: 'homework',
        label: 'Homework & Assignments',
        description: 'Worksheet publishing, due-date tracking & completion toggles',
        group: 'Academics & Portal'
    },
    {
        id: 'lesson-plans',
        label: 'Lesson Plans & Syllabus',
        description: 'Weekly teacher pacing plans and principal review notes',
        group: 'Academics & Portal'
    },
    {
        id: 'calendar',
        label: 'Yearly Academic Calendar',
        description: 'Term schedules, exam windows, holidays & PTM announcements',
        group: 'Academics & Portal'
    },
    {
        id: 'hr',
        label: 'HR & Staff Directory',
        description: 'Faculty onboarding, departments, roles & portal login provisioning',
        group: 'HR & Operations',
        alwaysUnlocked: true
    },
    {
        id: 'employee-attendance',
        label: 'Employee Attendance',
        description: 'Daily faculty check-in sheets and half-day/leave status sync',
        group: 'HR & Operations'
    },
    {
        id: 'leaves',
        label: 'Leave Approvals & Requests',
        description: 'Employee & student leave applications with quota deductions',
        group: 'HR & Operations'
    },
    {
        id: 'branches',
        label: 'Multi-Branch Management (Level 2)',
        description: 'Provision and oversee Level 2 Branch Campuses under Main School',
        group: 'Governance & Website'
    },
    {
        id: 'website',
        label: 'Full Website & Custom Portal Access',
        description: 'Branded campus portal landing pages and extended parent/student tools',
        group: 'Governance & Website'
    }
];
const SUBSCRIPTION_PLANS = [
    {
        id: 'starter',
        code: 'SINGLE-CAMPUS',
        name: 'Single Campus',
        audience: 'For standalone academies',
        description: 'Essential academic operations, student/employee attendance, and HR directory for a single school.',
        monthlyPrice: 15000,
        yearlyMonthlyPrice: 12000,
        trialDays: 7,
        maxStudents: 500,
        maxStaff: 40,
        maxBranches: 0,
        maxStudentsLabel: 'Up to 500',
        maxStaffLabel: 'Up to 40',
        branchAllowanceLabel: 'Single Campus Only — 0 Branches',
        multiBranchEnabled: false,
        allowBranches: false,
        fullWebsiteAccess: false,
        isActive: true,
        includedModules: [
            'students',
            'student-attendance',
            'marks',
            'homework',
            'calendar',
            'hr',
            'employee-attendance'
        ],
        features: [
            'Student & employee daily attendance',
            'Marks gradebook & homework publishing',
            'Yearly academic calendar & holidays',
            'Core HR staff directory & profiles'
        ]
    },
    {
        id: 'growth',
        code: 'GROWTH-CAMPUS',
        name: 'Growth Campus',
        audience: 'For expanding high-capacity campuses',
        description: 'Complete HR leave workflows, lesson plan audits, and expanded seat capacity.',
        monthlyPrice: 35000,
        yearlyMonthlyPrice: 28000,
        trialDays: 7,
        maxStudents: 1500,
        maxStaff: 150,
        maxBranches: 0,
        maxStudentsLabel: 'Up to 1,500',
        maxStaffLabel: 'Up to 150',
        branchAllowanceLabel: 'Single Campus Only — 0 Branches',
        multiBranchEnabled: false,
        allowBranches: false,
        fullWebsiteAccess: false,
        isActive: true,
        recommended: true,
        includedModules: [
            'students',
            'student-attendance',
            'marks',
            'homework',
            'lesson-plans',
            'calendar',
            'hr',
            'employee-attendance',
            'leaves'
        ],
        features: [
            'Everything in Single Campus plan',
            'Up to 1,500 students & 150 staff seats',
            'Staff & student leave approval workflows',
            'Lesson plans & syllabus coverage audits'
        ]
    },
    {
        id: 'enterprise',
        code: 'PREMIUM-MULTI-BRANCH',
        name: 'Premium Multi-Branch',
        audience: 'For multi-campus school networks',
        description: 'Unlimited campuses under strict 2-level governance with full website access and consolidated HR.',
        monthlyPrice: 75000,
        yearlyMonthlyPrice: 60000,
        trialDays: 7,
        maxStudents: null,
        maxStaff: null,
        maxBranches: null,
        maxStudentsLabel: 'Unlimited',
        maxStaffLabel: 'Unlimited',
        branchAllowanceLabel: 'Multi-Branch Enabled (Unlimited Level 2)',
        multiBranchEnabled: true,
        allowBranches: true,
        fullWebsiteAccess: true,
        isActive: true,
        includedModules: [
            'students',
            'student-attendance',
            'marks',
            'homework',
            'lesson-plans',
            'calendar',
            'hr',
            'employee-attendance',
            'leaves',
            'branches',
            'website'
        ],
        features: [
            'Everything in Growth Campus plan',
            'Unlimited Level 2 Branch Campuses',
            'Full website & custom portal access',
            'Unlimited students & HR staff seats',
            'Audit-ready term & cross-campus oversight'
        ]
    }
];
function canCreateBranch(school) {
    if (!school) return false;
    return school.parentSchoolId === null;
}
function isMainSchool(school) {
    return canCreateBranch(school);
}
function getChildBranches(schools, mainSchoolId) {
    return schools.filter((s)=>s.parentSchoolId === mainSchoolId);
}
function getParentSchool(schools, school) {
    if (!school || !school.parentSchoolId) return null;
    return schools.find((s)=>s.id === school.parentSchoolId) ?? null;
}
function isRestrictedZeroBranchPlan(plan, school) {
    const planId = (plan?.id ?? '').trim().toLowerCase();
    const planCode = (plan?.code ?? '').trim().toUpperCase();
    const planName = (plan?.name ?? '').trim().toLowerCase();
    const schoolPlanId = (school?.planId ?? '').trim().toLowerCase();
    const schoolPlanName = (school?.planName ?? '').trim().toLowerCase();
    if (planId === 'starter' || planId === 'growth') return true;
    if (planCode === 'SINGLE-CAMPUS' || planCode === 'GROWTH-CAMPUS') return true;
    if (planName.includes('single campus') || planName.includes('growth campus') || planName === 'starter') {
        return true;
    }
    if (!plan) {
        if (schoolPlanId === 'starter' || schoolPlanId === 'growth') return true;
        if (schoolPlanName.includes('single campus') || schoolPlanName.includes('growth campus') || schoolPlanName.includes('single') || schoolPlanName.includes('growth') || schoolPlanName.includes('starter')) {
            return true;
        }
    }
    return false;
}
function normalizePlanBranchLimits(plan) {
    const forceZero = isRestrictedZeroBranchPlan(plan);
    const rawAllows = typeof plan.allowBranches === 'boolean' ? plan.multiBranchEnabled && plan.allowBranches : plan.multiBranchEnabled;
    const isUnlimited = plan.maxBranches === null || typeof plan.maxBranches === 'number' && plan.maxBranches < 0;
    const hasPositiveCap = typeof plan.maxBranches === 'number' && plan.maxBranches > 0;
    const allowBranches = !forceZero && rawAllows && (isUnlimited || hasPositiveCap);
    if (!allowBranches) {
        return {
            ...plan,
            maxBranches: 0,
            multiBranchEnabled: false,
            allowBranches: false,
            branchAllowanceLabel: 'Single Campus Only — 0 Branches',
            includedModules: Array.isArray(plan.includedModules) ? plan.includedModules.filter((m)=>m !== 'branches') : []
        };
    }
    if (isUnlimited) {
        return {
            ...plan,
            maxBranches: null,
            multiBranchEnabled: true,
            allowBranches: true,
            branchAllowanceLabel: plan.branchAllowanceLabel && !/0\s*branch/i.test(plan.branchAllowanceLabel) ? plan.branchAllowanceLabel : 'Multi-Branch Enabled (Unlimited Level 2)'
        };
    }
    const normalizedCap = Math.max(1, Math.round(plan.maxBranches));
    return {
        ...plan,
        maxBranches: normalizedCap,
        multiBranchEnabled: true,
        allowBranches: true,
        branchAllowanceLabel: `Multi-Branch Enabled (Up to ${formatNumber(normalizedCap)} Branches)`
    };
}
function getSchoolBranchAllowance(school, plans, schools) {
    if (!school || !canCreateBranch(school)) {
        return {
            allowed: false,
            allowBranches: false,
            maxBranches: 0,
            currentBranchCount: 0,
            remainingBranches: 0,
            planName: school?.planName ?? 'Unknown Plan',
            statusLabel: '0 branches allowed',
            reason: 'NOT_MAIN_SCHOOL',
            errorMessage: 'Branch campuses cannot create sub-branches under the 2-level hierarchy policy.'
        };
    }
    const currentBranchCount = getChildBranches(schools, school.id).length;
    const matchedRaw = resolveSchoolPlan(school, plans);
    const matched = matchedRaw ? normalizePlanBranchLimits(matchedRaw) : undefined;
    const planName = matched?.name ?? school.planName ?? 'Current Plan';
    if (!matched || isRestrictedZeroBranchPlan(matched, school) || !matched.allowBranches || !matched.multiBranchEnabled || matched.maxBranches === 0) {
        return {
            allowed: false,
            allowBranches: false,
            maxBranches: 0,
            currentBranchCount,
            remainingBranches: 0,
            planName,
            statusLabel: '0 branches allowed',
            reason: 'PLAN_DISALLOWS_BRANCHES',
            errorMessage: 'Branch creation requires the Premium Multi-Branch plan.'
        };
    }
    if (matched.maxBranches !== null && matched.maxBranches > 0) {
        const remainingBranches = Math.max(0, matched.maxBranches - currentBranchCount);
        if (remainingBranches <= 0) {
            return {
                allowed: false,
                allowBranches: true,
                maxBranches: matched.maxBranches,
                currentBranchCount,
                remainingBranches: 0,
                planName,
                statusLabel: `Branch limit reached (${currentBranchCount}/${formatNumber(matched.maxBranches)})`,
                reason: 'LIMIT_REACHED',
                errorMessage: `Branch limit reached (${formatNumber(matched.maxBranches)} max on ${planName}). Upgrade to Premium Multi-Branch to add more branches.`
            };
        }
        return {
            allowed: true,
            allowBranches: true,
            maxBranches: matched.maxBranches,
            currentBranchCount,
            remainingBranches,
            planName,
            statusLabel: `Branches allowed (${currentBranchCount}/${formatNumber(matched.maxBranches)})`
        };
    }
    return {
        allowed: true,
        allowBranches: true,
        maxBranches: null,
        currentBranchCount,
        remainingBranches: null,
        planName,
        statusLabel: 'Branches allowed (Unlimited)'
    };
}
function formatNumber(value) {
    return new Intl.NumberFormat('en-US').format(value);
}
function formatPKR(amount, compact = false) {
    const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
    if (compact) {
        const abs = Math.abs(safe);
        if (abs >= 1_000_000) {
            return `PKR ${(safe / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
        }
        if (abs >= 10_000) {
            return `PKR ${(safe / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
        }
    }
    return `PKR ${safe.toLocaleString('en-US')}`;
}
function getSchoolAccessBlockStatus(school, nowMs = Date.now()) {
    if (!school) {
        return {
            isBlocked: false,
            reason: null,
            statusLabel: 'Active',
            detailMessage: ''
        };
    }
    const rawSub = String(school.subscriptionStatus ?? '').trim().toLowerCase();
    const legacyStatus = String(school.status ?? '').trim().toLowerCase();
    if (school.isActive === false || rawSub === 'suspended' || rawSub === 'locked' || legacyStatus === 'suspended' || legacyStatus === 'locked') {
        return {
            isBlocked: true,
            reason: 'SUSPENDED',
            statusLabel: 'Access Suspended',
            detailMessage: 'Access to this campus workspace has been suspended. Renew your subscription or contact platform support to restore full access.'
        };
    }
    if (rawSub === 'expired' || legacyStatus === 'expired') {
        return {
            isBlocked: true,
            reason: 'EXPIRED',
            statusLabel: 'Free Trial Ended',
            detailMessage: 'Your 7-Day Free Trial or subscription period has ended. Select a plan and upload your payment receipt to unlock all campus modules.'
        };
    }
    if (rawSub === 'trial') {
        const trialEndMs = new Date(school.trialEndsAt).getTime();
        if (Number.isFinite(trialEndMs) && nowMs >= trialEndMs) {
            return {
                isBlocked: true,
                reason: 'TRIAL_ENDED',
                statusLabel: 'Free Trial Ended',
                detailMessage: 'Your 7-Day Free Trial has ended. Select a plan and upload your payment receipt to unlock all campus modules.'
            };
        }
    }
    return {
        isBlocked: false,
        reason: null,
        statusLabel: 'Active',
        detailMessage: ''
    };
}
function isSchoolAccessBlocked(school, nowMs = Date.now()) {
    return getSchoolAccessBlockStatus(school, nowMs).isBlocked;
}
function getTrialDaysRemaining(trialEndsAt, nowMs = Date.now()) {
    const diffMs = new Date(trialEndsAt).getTime() - nowMs;
    return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}
function getCountdownParts(trialEndsAt, nowMs = Date.now()) {
    const diffMs = new Date(trialEndsAt).getTime() - nowMs;
    if (diffMs <= 0) {
        return {
            isExpired: true,
            days: 0,
            hours: 0,
            minutes: 0,
            seconds: 0,
            daysLeftCeil: 0,
            formatted: '00d : 00h : 00m : 00s'
        };
    }
    const totalSeconds = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor(totalSeconds % 86400 / 3600);
    const minutes = Math.floor(totalSeconds % 3600 / 60);
    const seconds = totalSeconds % 60;
    const daysLeftCeil = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
    const pad = (n)=>String(n).padStart(2, '0');
    return {
        isExpired: false,
        days,
        hours,
        minutes,
        seconds,
        daysLeftCeil,
        formatted: `${pad(days)}d : ${pad(hours)}h : ${pad(minutes)}m : ${pad(seconds)}s`
    };
}
function formatShortDate(isoDate) {
    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    }).format(new Date(isoDate));
}
function slugifySchoolCode(name) {
    return name.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').slice(0, 32);
}
const ROLE_META = {
    SUPER_ADMIN: {
        label: 'Super Admin',
        shortLabel: 'Super Admin',
        description: 'Complete A-to-Z platform & campus access across schools, branches, academics, HR, finance, and transport.',
        personaName: 'Salman Farooq',
        personaTitle: 'Platform Owner'
    },
    ASSOCIATE_ADMIN: {
        label: 'Associate Admin',
        shortLabel: 'Associate Admin',
        description: 'Delegated platform administrator with modular checkbox-controlled access assigned by Super Admin.',
        personaName: 'Associate Administrator',
        personaTitle: 'Modular Platform Access'
    },
    SCHOOL_ADMIN: {
        label: 'Principal / School Admin',
        shortLabel: 'Principal / School Admin',
        description: 'School owner & campus leadership — manages staff, students, attendance, fee vouchers, salaries, leaves, and branches.',
        personaName: 'Dr. Ayesha Siddiqui',
        personaTitle: 'Principal / School Owner'
    },
    STAFF_ADMIN: {
        label: 'Admin Staff',
        shortLabel: 'Admin Staff',
        description: 'Campus office operations — manages student admissions, HR directory, attendance, leaves, and transport without financial access.',
        personaName: 'Faisal Nadeem',
        personaTitle: 'Campus Office Admin'
    },
    TEACHER: {
        label: 'Teacher',
        shortLabel: 'Teacher',
        description: 'Daily student attendance, marks uploading, homework, and lesson plans.',
        personaName: 'Bilal Mahmood',
        personaTitle: 'Senior Mathematics Faculty'
    },
    STUDENT_PARENT: {
        label: 'Student',
        shortLabel: 'Student',
        description: 'Individual student attendance, published marks, homework, and leave requests.',
        personaName: 'Zainab Tariq',
        personaTitle: 'Student Portal Account'
    }
};
function getSystemRoleDisplayLabel(role) {
    switch(role){
        case 'SCHOOL_ADMIN':
            return 'Principal';
        case 'STAFF_ADMIN':
            return 'Admin Staff';
        case 'TEACHER':
            return 'Teacher';
        case 'STUDENT_PARENT':
            return 'Parent';
        case 'SUPER_ADMIN':
            return 'Super Admin';
        case 'ASSOCIATE_ADMIN':
            return 'Associate Admin';
        default:
            return 'Staff';
    }
}
function getUserDisplayRoleLabel(params) {
    const hrRole = params.staffMember?.roleTitle?.trim();
    if (hrRole) {
        return normalizeStaffRoleName(hrRole) || hrRole;
    }
    return getSystemRoleDisplayLabel(params.role);
}
const DEFAULT_STAFF_ROLES = [
    'Teacher',
    'Admin Staff',
    'Coordinator',
    'Accountant',
    'Support'
];
const PROTECTED_SYSTEM_STAFF_ROLES = [
    'Teacher',
    'Admin Staff'
];
function normalizeStaffRoleName(raw) {
    const cleaned = (raw ?? '').trim().replace(/\s+/g, ' ');
    if (!cleaned) return '';
    const formatSegment = (segment)=>{
        if (!segment) return '';
        if (segment.length >= 2 && segment.length <= 4 && segment === segment.toUpperCase() && /^[A-Z]+$/.test(segment)) {
            return segment;
        }
        const lower = segment.toLowerCase();
        if (lower === 'it' || lower === 'hr' || lower === 'pt' || lower === 'pe' || lower === 'vp') {
            return lower.toUpperCase();
        }
        return lower.charAt(0).toUpperCase() + lower.slice(1);
    };
    return cleaned.split(' ').map((word)=>word.split('-').map(formatSegment).join('-')).join(' ');
}
function isProtectedStaffRole(roleName) {
    const lower = normalizeStaffRoleName(roleName).toLowerCase();
    return PROTECTED_SYSTEM_STAFF_ROLES.some((core)=>core.toLowerCase() === lower);
}
function isDriverRoleTitle(roleTitle) {
    const normalized = normalizeStaffRoleName(roleTitle ?? '');
    if (!normalized) return false;
    return /\bdriver\b/i.test(normalized) || /driver/i.test(normalized);
}
function isDriverStaffRecord(staff) {
    if (!staff) return false;
    return isDriverRoleTitle(staff.roleTitle);
}
const DRIVER_ALLOWED_ROUTE_PREFIXES = [
    '/dashboard/transport',
    '/dashboard/attendance/employees',
    '/dashboard/leaves',
    '/dashboard/calendar'
];
function isDriverAllowedPath(pathname) {
    const cleaned = (pathname || '').trim().replace(/\/+$/, '') || '/';
    if (cleaned === '/dashboard') return true;
    return DRIVER_ALLOWED_ROUTE_PREFIXES.some((prefix)=>cleaned === prefix || cleaned.startsWith(`${prefix}/`));
}
function sortStaffRoleLabels(roles) {
    const deduped = new Map();
    for (const raw of roles){
        if (typeof raw !== 'string') continue;
        const normalized = normalizeStaffRoleName(raw);
        if (!normalized) continue;
        const key = normalized.toLowerCase();
        if (!deduped.has(key)) {
            deduped.set(key, normalized);
        }
    }
    const defaultOrder = new Map(DEFAULT_STAFF_ROLES.map((role, index)=>[
            role.toLowerCase(),
            index
        ]));
    return Array.from(deduped.values()).sort((a, b)=>{
        const idxA = defaultOrder.get(a.toLowerCase());
        const idxB = defaultOrder.get(b.toLowerCase());
        if (idxA !== undefined && idxB !== undefined) return idxA - idxB;
        if (idxA !== undefined) return -1;
        if (idxB !== undefined) return 1;
        return a.localeCompare(b, undefined, {
            numeric: true,
            sensitivity: 'base'
        });
    });
}
function getDefaultStaffSalary(roleTitle) {
    const normalized = normalizeStaffRoleName(roleTitle).toLowerCase();
    switch(normalized){
        case 'coordinator':
            return 55000;
        case 'accountant':
            return 50000;
        case 'teacher':
            return 45000;
        case 'admin staff':
            return 42000;
        case 'librarian':
        case 'lab assistant':
            return 38000;
        case 'clerk':
            return 35000;
        case 'support':
            return 32000;
        case 'watchman':
        case 'guard':
        case 'security guard':
        case 'office boy':
            return 30000;
        default:
            return 35000;
    }
}
function isPrincipalOwnerStaffRecord(member, schools, authAccounts) {
    if (member.isSchoolOwner) return true;
    const id = (member.id || '').trim();
    if (id.startsWith('stf-admin-') || id.startsWith('stf-br-')) {
        return true;
    }
    const email = (member.email || '').trim().toLowerCase();
    if (!email) return false;
    // Any email registered as a Main School or Branch Campus Principal / Owner
    if (schools.some((s)=>(s.adminEmail || '').trim().toLowerCase() === email)) {
        return true;
    }
    // Any non-hired SCHOOL_ADMIN auth account (excludes employees hired via addStaffMember whose ids start with usr-stf-)
    if (authAccounts.some((acc)=>acc.role === 'SCHOOL_ADMIN' && !acc.id.startsWith('usr-stf-') && (acc.email || '').trim().toLowerCase() === email)) {
        return true;
    }
    return false;
}
const EARLY_YEARS_CLASS_OPTIONS = [
    'Playgroup',
    'Nursery',
    'Preschool',
    'Prep'
];
const PRIMARY_CLASS_OPTIONS = [
    'Class 1',
    'Class 2',
    'Class 3',
    'Class 4',
    'Class 5'
];
const MIDDLE_CLASS_OPTIONS = [
    'Class 6',
    'Class 7',
    'Class 8'
];
const SECONDARY_CLASS_OPTIONS = [
    'Class 9',
    'Class 10'
];
const CANONICAL_CLASSES = [
    'Playgroup',
    'Nursery',
    'Preschool',
    'Prep',
    'Class 1',
    'Class 2',
    'Class 3',
    'Class 4',
    'Class 5',
    'Class 6',
    'Class 7',
    'Class 8',
    'Class 9',
    'Class 10'
];
const ALL_CLASS_OPTIONS = CANONICAL_CLASSES;
const CLASS_OPTION_GROUPS = [
    {
        label: 'Early Years',
        options: EARLY_YEARS_CLASS_OPTIONS
    },
    {
        label: 'Primary (Class 1 – Class 5)',
        options: PRIMARY_CLASS_OPTIONS
    },
    {
        label: 'Middle (Class 6 – Class 8)',
        options: MIDDLE_CLASS_OPTIONS
    },
    {
        label: 'Secondary (Class 9 – Class 10)',
        options: SECONDARY_CLASS_OPTIONS
    }
];
const DEFAULT_CLASS_OPTION = 'Class 7';
function normalizeClassLabel(rawClass) {
    const cleaned = (rawClass ?? '').trim();
    if (!cleaned) return DEFAULT_CLASS_OPTION;
    const exact = CANONICAL_CLASSES.find((opt)=>opt.toLowerCase() === cleaned.toLowerCase());
    if (exact) return exact;
    const lower = cleaned.toLowerCase();
    if (lower.includes('playgroup') || lower === 'pg' || lower === 'play group') {
        return 'Playgroup';
    }
    if (lower.includes('nursery')) {
        return 'Nursery';
    }
    if (lower.includes('preschool') || lower.includes('pre-school') || lower.includes('pre school')) {
        return 'Preschool';
    }
    if (lower === 'prep' || lower.startsWith('prep ') || lower === 'kg' || lower.includes('kg-') || lower.includes('kindergarten') || lower.includes('montessori')) {
        return 'Prep';
    }
    // Backward-compatible migration for legacy grouped ranges
    if (lower.includes('primary') || lower.includes('1–5') || lower.includes('1-5')) {
        return 'Class 3';
    }
    if (lower.includes('middle') || lower.includes('6–8') || lower.includes('6-8')) {
        return 'Class 7';
    }
    if (lower.includes('matric') || lower.includes('secondary') || lower.includes('9–10') || lower.includes('9-10')) {
        return 'Class 9';
    }
    const numMatch = lower.match(/\b(?:grade|class|std|standard)?\s*(\d{1,2})\b/);
    if (numMatch) {
        const num = parseInt(numMatch[1], 10);
        if (num >= 1 && num <= 10) return `Class ${num}`;
        if (num >= 11 && num <= 12) return 'Class 10';
    }
    return DEFAULT_CLASS_OPTION;
}
function normalizeLegacyGradeText(text) {
    if (!text) return text;
    return text.replace(/Classes\s*1[–-]5\s*\(Primary\)/gi, 'Class 3').replace(/Classes\s*6[–-]8\s*\(Middle\)/gi, 'Class 7').replace(/Classes\s*9[–-]10\s*\(Matric\s*\/\s*Secondary\)/gi, 'Class 9').replace(/\bGrade\s*(\d{1,2})\b/gi, (match)=>normalizeClassLabel(match));
}
const STUDENT_GRADE_OPTIONS = [
    ...CANONICAL_CLASSES
];
const DEFAULT_CLASS_SECTIONS = [
    'Section A',
    'Section B',
    'Section C'
];
const CANONICAL_SECTIONS = DEFAULT_CLASS_SECTIONS;
const STUDENT_SECTION_OPTIONS = [
    ...DEFAULT_CLASS_SECTIONS
];
const STANDARD_SECTIONS = DEFAULT_CLASS_SECTIONS;
function normalizeSectionName(raw) {
    const cleaned = (raw ?? '').trim().replace(/\s+/g, ' ');
    if (!cleaned) return '';
    if (/^[A-Za-z]$/.test(cleaned)) {
        return `Section ${cleaned.toUpperCase()}`;
    }
    const singleLetterMatch = cleaned.match(/^section\s+([A-Za-z])$/i);
    if (singleLetterMatch) {
        return `Section ${singleLetterMatch[1].toUpperCase()}`;
    }
    const sectionPrefixMatch = cleaned.match(/^section\s+(.+)$/i);
    if (sectionPrefixMatch) {
        const rest = sectionPrefixMatch[1].trim();
        if (!rest) return '';
        return `Section ${rest.charAt(0).toUpperCase()}${rest.slice(1)}`;
    }
    return `${cleaned.charAt(0).toUpperCase()}${cleaned.slice(1)}`;
}
function sortSectionLabels(sections) {
    const deduped = new Map();
    for (const raw of sections){
        if (typeof raw !== 'string') continue;
        const normalized = normalizeSectionName(raw);
        if (!normalized) continue;
        const key = normalized.toLowerCase();
        if (!deduped.has(key)) {
            deduped.set(key, normalized);
        }
    }
    return Array.from(deduped.values()).sort((a, b)=>{
        const matchA = a.match(/^Section\s+([A-Z])$/);
        const matchB = b.match(/^Section\s+([A-Z])$/);
        if (matchA && matchB) {
            return matchA[1].localeCompare(matchB[1]);
        }
        if (matchA) return -1;
        if (matchB) return 1;
        return a.localeCompare(b, undefined, {
            numeric: true,
            sensitivity: 'base'
        });
    });
}
function suggestNextSectionName(existingSections) {
    const existingSet = new Set(existingSections.map((s)=>normalizeSectionName(s).toLowerCase()).filter(Boolean));
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for(let i = 0; i < alphabet.length; i += 1){
        const candidate = `Section ${alphabet[i]}`;
        if (!existingSet.has(candidate.toLowerCase())) {
            return candidate;
        }
    }
    return `Section ${existingSections.length + 1}`;
}
function normalizeAssignedClasses(classes) {
    if (!Array.isArray(classes) || classes.length === 0) return [];
    const normalizedSet = new Set();
    for (const raw of classes){
        if (typeof raw !== 'string' || !raw.trim()) continue;
        normalizedSet.add(normalizeClassLabel(raw));
    }
    return ALL_CLASS_OPTIONS.filter((opt)=>normalizedSet.has(opt));
}
function normalizeAssignedSections(sections) {
    if (!Array.isArray(sections) || sections.length === 0) return [];
    return sortSectionLabels(sections);
}
function isStudentAssignedToTeacher(student, teacher) {
    if (!teacher) return false;
    if (student.schoolId !== teacher.schoolId) return false;
    const assignedClasses = normalizeAssignedClasses(teacher.assignedClasses);
    if (assignedClasses.length === 0) return false;
    const stuClass = normalizeClassLabel(student.className);
    if (!assignedClasses.includes(stuClass)) return false;
    const assignedSections = normalizeAssignedSections(teacher.assignedSections);
    if (assignedSections.length > 0) {
        const stuSectionLower = normalizeSectionName(student.section).toLowerCase();
        if (!assignedSections.some((sec)=>sec.toLowerCase() === stuSectionLower)) {
            return false;
        }
    }
    return true;
}
function getStudentFatherName(student) {
    return student.fatherName?.trim() || student.parentName?.trim() || student.guardianName?.trim() || 'Not Provided';
}
function getStudentContactPhone(student) {
    return student.contactPhone?.trim() || student.phone?.trim() || 'Not Provided';
}
function getDefaultStudentMonthlyFee(className) {
    const normalized = normalizeClassLabel(className);
    if (normalized === 'Playgroup' || normalized === 'Nursery' || normalized === 'Preschool' || normalized === 'Prep') {
        return 7500;
    }
    if (normalized === 'Class 1' || normalized === 'Class 2' || normalized === 'Class 3' || normalized === 'Class 4' || normalized === 'Class 5') {
        return 9500;
    }
    if (normalized === 'Class 6' || normalized === 'Class 7' || normalized === 'Class 8') {
        return 12500;
    }
    return 14500;
}
function resolveSchoolPlan(school, plans = SUBSCRIPTION_PLANS) {
    if (school.planId) {
        const byId = plans.find((p)=>p.id === school.planId);
        if (byId) return byId;
    }
    const normalized = (school.planName || '').toLowerCase();
    const byName = plans.find((p)=>p.name.toLowerCase() === normalized);
    if (byName) return byName;
    if (normalized.includes('starter') || normalized.includes('single')) {
        return plans.find((p)=>p.id === 'starter' || p.name.toLowerCase().includes('single'));
    }
    if (normalized.includes('growth')) {
        return plans.find((p)=>p.id === 'growth' || p.name.toLowerCase().includes('growth'));
    }
    if (normalized.includes('enterprise') || normalized.includes('premium') || normalized.includes('multi')) {
        return plans.find((p)=>p.id === 'enterprise' || p.name.toLowerCase().includes('multi'));
    }
    return undefined;
}
function getEffectiveMonthlyFee(school, plans = SUBSCRIPTION_PLANS) {
    if (typeof school.customMonthlyFee === 'number' && !Number.isNaN(school.customMonthlyFee)) {
        return Math.max(0, school.customMonthlyFee);
    }
    const matchedPlan = resolveSchoolPlan(school, plans);
    if (matchedPlan) {
        return school.billingCycle === 'yearly' ? matchedPlan.yearlyMonthlyPrice : matchedPlan.monthlyPrice;
    }
    return 0;
}
function getPlanStudentCap(school, plans = SUBSCRIPTION_PLANS) {
    if (school.subscriptionStatus === 'trial') {
        return {
            limit: null,
            planLabel: '7-Day Free Trial (Unlimited)'
        };
    }
    const matched = resolveSchoolPlan(school, plans);
    if (matched) {
        if (matched.maxStudents === null) {
            return {
                limit: null,
                planLabel: `${matched.name} (Unlimited)`
            };
        }
        return {
            limit: matched.maxStudents,
            planLabel: `${matched.name} (${formatNumber(matched.maxStudents)} max)`
        };
    }
    const normalized = (school.planName || '').toLowerCase();
    if (normalized.includes('starter') || normalized.includes('single')) {
        return {
            limit: 500,
            planLabel: 'Single Campus (500 max)'
        };
    }
    if (normalized.includes('growth')) {
        return {
            limit: 1500,
            planLabel: 'Growth Campus (1,500 max)'
        };
    }
    return {
        limit: null,
        planLabel: `${school.planName || 'Multi-Branch'} (Unlimited)`
    };
}
function generateUniqueStudentRollNumber(students, linkedChildren = [], _schoolId) {
    const year = new Date().getFullYear();
    const existingSet = new Set();
    for (const s of students){
        if (s.admissionNo) {
            existingSet.add(s.admissionNo.trim().toLowerCase());
        }
    }
    for (const child of linkedChildren){
        if (child.rollNumber) {
            existingSet.add(child.rollNumber.trim().toLowerCase());
        }
    }
    let seq = 1;
    let candidate = `ADM-${year}-${String(seq).padStart(4, '0')}`;
    while(existingSet.has(candidate.toLowerCase())){
        seq += 1;
        candidate = `ADM-${year}-${String(seq).padStart(4, '0')}`;
    }
    return candidate;
}
function suggestNextAdmissionNo(students, schoolId, linkedChildren = []) {
    return generateUniqueStudentRollNumber(students, linkedChildren, schoolId);
}
function getSchoolEmailDomain(school) {
    const adminEmail = school?.adminEmail?.trim().toLowerCase() ?? '';
    const atIdx = adminEmail.indexOf('@');
    if (atIdx !== -1 && atIdx < adminEmail.length - 1) {
        return adminEmail.slice(atIdx + 1);
    }
    const code = school?.code?.trim().toLowerCase().replace(/[^a-z0-9-]/g, '') || 'educore';
    return `${code}.edu`;
}
function suggestStudentLoginId(name, admissionNo, school, existingLoginIds = []) {
    const domain = getSchoolEmailDomain(school);
    const taken = new Set(existingLoginIds.map((id)=>id.trim().toLowerCase()));
    const cleanNameParts = name.toLowerCase().trim().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean);
    const admSlug = admissionNo.toLowerCase().trim().replace(/[^a-z0-9]/g, '');
    const baseLocal = cleanNameParts.length >= 2 ? `${cleanNameParts[0]}.${cleanNameParts[cleanNameParts.length - 1]}` : cleanNameParts.length === 1 ? cleanNameParts[0] : `std.${admSlug || 'student'}`;
    const primary = `${baseLocal}@${domain}`;
    if (!taken.has(primary)) return primary;
    if (admSlug) {
        const withAdm = `${baseLocal}.${admSlug}@${domain}`;
        if (!taken.has(withAdm)) return withAdm;
    }
    let counter = 2;
    while(taken.has(`${baseLocal}${counter}@${domain}`)){
        counter += 1;
    }
    return `${baseLocal}${counter}@${domain}`;
}
function generateRandomStudentPassword() {
    const digits = Math.floor(1000 + Math.random() * 9000);
    const prefixes = [
        'edu',
        'std',
        'cam',
        'sch'
    ];
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    return `${prefix}-${digits}`;
}
function isLeaveApproved(status) {
    return status === 'Approved' || status === 'APPROVED';
}
function resolveLeavePayType(status, payType, applicantType) {
    if (!isLeaveApproved(status) || applicantType === 'STUDENT') return null;
    return payType === 'UNPAID' ? 'UNPAID' : 'PAID';
}
function getLeaveDisplayBadge(req) {
    if (isLeaveApproved(req.status)) {
        if (req.applicantType === 'STUDENT') return 'Approved';
        return req.payType === 'UNPAID' ? 'Unpaid Approved' : 'Paid Approved';
    }
    if (req.status === 'Rejected') return 'Rejected';
    return 'Pending';
}
function getTodayIsoDate() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}
function offsetIsoDate(daysOffset) {
    const d = new Date();
    d.setDate(d.getDate() + daysOffset);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}
function calculateInclusiveDays(fromDate, toDate) {
    if (!fromDate || !toDate) return 0;
    const start = new Date(`${fromDate}T00:00:00`);
    const end = new Date(`${toDate}T00:00:00`);
    const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return diff >= 0 ? diff + 1 : 0;
}
function formatIsoDateReadable(isoDate) {
    if (!isoDate) return '—';
    const trimmed = isoDate.trim();
    const dateOnlyMatch = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    const parsed = dateOnlyMatch ? new Date(parseInt(dateOnlyMatch[1], 10), parseInt(dateOnlyMatch[2], 10) - 1, parseInt(dateOnlyMatch[3], 10)) : new Date(trimmed);
    if (Number.isNaN(parsed.getTime())) return isoDate;
    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    }).format(parsed);
}
function formatOrdinalDay(day) {
    const safe = Math.max(1, Math.round(Number(day) || 10));
    const mod100 = safe % 100;
    if (mod100 >= 11 && mod100 <= 13) return `${safe}th`;
    switch(safe % 10){
        case 1:
            return `${safe}st`;
        case 2:
            return `${safe}nd`;
        case 3:
            return `${safe}rd`;
        default:
            return `${safe}th`;
    }
}
const EXAM_NAMES = [
    'Monthly Test',
    'Midterm Exam',
    'Final Exam'
];
const DEFAULT_SUBJECTS = [
    'Mathematics',
    'English Language',
    'English Literature',
    'Urdu',
    'Sindhi',
    'Islamiat',
    'Pak Studies',
    'History',
    'General Science',
    'Physics',
    'Chemistry',
    'Biology',
    'Computer Science',
    'Social Studies'
];
const ACADEMIC_SUBJECTS = DEFAULT_SUBJECTS;
const CALENDAR_CATEGORIES = [
    'Holiday',
    'Exam',
    'PTM',
    'School Event'
];
const LESSON_PLAN_STATUSES = [
    'Planned',
    'In Progress',
    'Completed'
];
const LESSON_PLAN_CLASS_OPTIONS = [
    ...ALL_CLASS_OPTIONS
];
const LESSON_PLAN_SECTION_OPTIONS = [
    'Section A',
    'Section B',
    'Section C'
];
function resolveLessonPlanClassGroup(className) {
    return normalizeClassLabel(className);
}
function isTeacherLessonPlanOwner(plan, ctx) {
    const staffId = ctx.currentStaffMember?.id;
    if (staffId && plan.teacherId && plan.teacherId === staffId) {
        return true;
    }
    const userId = ctx.currentUser?.id;
    if (userId && plan.createdBy && plan.createdBy === userId) {
        return true;
    }
    const userEmail = (ctx.currentStaffMember?.email || ctx.currentUser?.email || '').trim().toLowerCase();
    if (userEmail && plan.authorEmail && plan.authorEmail.trim().toLowerCase() === userEmail) {
        return true;
    }
    const authorOrUserName = (ctx.currentStaffMember?.name || ctx.currentUser?.name || '').trim().toLowerCase();
    if (authorOrUserName && plan.teacherName.trim().toLowerCase() === authorOrUserName) {
        return true;
    }
    return false;
}
function canEditLessonPlan(plan, ctx) {
    if (!ctx.activeSchoolId || plan.schoolId !== ctx.activeSchoolId) {
        return false;
    }
    if (ctx.role === 'STAFF_ADMIN' || ctx.role === 'STUDENT_PARENT') {
        return false;
    }
    if (ctx.role === 'SUPER_ADMIN' || ctx.role === 'SCHOOL_ADMIN') {
        return true;
    }
    if (ctx.role === 'TEACHER') {
        if (isTeacherLessonPlanOwner(plan, ctx)) {
            return true;
        }
        const assignedClasses = normalizeAssignedClasses(ctx.currentStaffMember?.assignedClasses);
        if (assignedClasses.length > 0) {
            const planClass = normalizeClassLabel(plan.className);
            if (!assignedClasses.includes(planClass)) {
                return false;
            }
            const assignedSections = normalizeAssignedSections(ctx.currentStaffMember?.assignedSections);
            if (assignedSections.length > 0) {
                const planSection = normalizeSectionName(plan.section).toLowerCase();
                return assignedSections.some((sec)=>sec.toLowerCase() === planSection);
            }
            return true;
        }
    }
    return false;
}
function computeGradeFromPercentage(percentage) {
    if (percentage >= 90) return 'A+';
    if (percentage >= 80) return 'A';
    if (percentage >= 70) return 'B';
    if (percentage >= 60) return 'C';
    if (percentage >= 50) return 'D';
    return 'F';
}
const VAN_NAME_PRESETS = [
    'Suzuki Bolan',
    'Toyota HiAce',
    'Suzuki Every',
    'Honda BR-V',
    'Other Van'
];
function normalizeDriverTransportType(transportType, vanType) {
    if (transportType === 'OUTSOURCED' || transportType === 'OUTSOURCE_VAN' || vanType === 'OUTSOURCE_VAN' || vanType === 'OUTSOURCED') {
        return 'OUTSOURCED';
    }
    return 'SCHOOL_VAN';
}
function toLegacyVanType(transportType) {
    return transportType === 'OUTSOURCED' ? 'OUTSOURCE_VAN' : 'SCHOOL_VAN';
}
function getDriverTransportLabel(driver) {
    return normalizeDriverTransportType(driver.transportType, driver.vanType) === 'SCHOOL_VAN' ? 'School Van' : 'Outsourced';
}
function formatDriverSelectOption(driver) {
    const typeLabel = getDriverTransportLabel(driver);
    const routePart = driver.routeArea ? ` · ${driver.routeArea}` : '';
    return `${driver.vehicleNumber} (${driver.vanName}) — ${driver.driverName} (${typeLabel}${routePart})`;
}
const FEE_SLIP_PAYMENT_METHODS = [
    'Cash',
    'Bank Transfer',
    'JazzCash / Easypaisa',
    'Card'
];
const FEE_BILLING_MONTH_PRESETS = [
    'November 2026',
    'December 2026',
    'January 2027',
    'February 2027',
    'March 2027'
];
const VOUCHER_COPY_LABELS = [
    'Bank Copy',
    'Student Copy',
    'School Copy'
];
function createDefaultBankAccountSettings(schoolName = 'School Campus') {
    const safeTitle = (schoolName || 'School Campus').trim();
    return {
        primary: {
            bankName: 'HBL (Habib Bank Limited)',
            accountTitle: `${safeTitle} Fee Collection`,
            accountNumber: '0142-79014825-03',
            iban: 'PK36HABB0001427901482503'
        },
        secondary: {
            bankName: 'Meezan Bank Limited',
            accountTitle: `${safeTitle} Backup Account`,
            accountNumber: '0214-01059283-01',
            iban: 'PK82MEZN0002140105928301'
        },
        activeMode: 'PRIMARY'
    };
}
function normalizeBankAccountInfo(raw, fallback) {
    return {
        bankName: typeof raw?.bankName === 'string' ? raw.bankName.trim() : fallback?.bankName ?? '',
        accountTitle: typeof raw?.accountTitle === 'string' ? raw.accountTitle.trim() : fallback?.accountTitle ?? '',
        accountNumber: typeof raw?.accountNumber === 'string' ? raw.accountNumber.trim() : fallback?.accountNumber ?? '',
        iban: typeof raw?.iban === 'string' ? raw.iban.trim().toUpperCase().replace(/\s+/g, '') : fallback?.iban ?? ''
    };
}
function normalizeBankAccountSettings(raw, schoolName = 'School Campus') {
    const defaults = createDefaultBankAccountSettings(schoolName);
    const rawMode = String(raw?.activeMode ?? defaults.activeMode).toUpperCase();
    const activeMode = rawMode === 'SECONDARY' ? 'SECONDARY' : rawMode === 'BOTH' ? 'BOTH' : 'PRIMARY';
    return {
        primary: normalizeBankAccountInfo(raw?.primary, defaults.primary),
        secondary: normalizeBankAccountInfo(raw?.secondary, defaults.secondary),
        activeMode
    };
}
function isBankAccountConfigured(account) {
    if (!account) return false;
    return Boolean(account.iban && account.iban.trim() || account.accountNumber && account.accountNumber.trim() || account.bankName && account.bankName.trim());
}
function resolveActiveBankAccounts(settings) {
    if (!settings) return [];
    const primaryValid = isBankAccountConfigured(settings.primary);
    const secondaryValid = isBankAccountConfigured(settings.secondary);
    const entries = [];
    if (settings.activeMode === 'PRIMARY' && primaryValid) {
        entries.push({
            role: 'PRIMARY',
            label: 'Primary Bank',
            account: settings.primary
        });
    } else if (settings.activeMode === 'SECONDARY' && secondaryValid) {
        entries.push({
            role: 'SECONDARY',
            label: 'Backup Bank',
            account: settings.secondary
        });
    } else if (settings.activeMode === 'BOTH') {
        if (primaryValid) {
            entries.push({
                role: 'PRIMARY',
                label: 'Primary',
                account: settings.primary
            });
        }
        if (secondaryValid) {
            entries.push({
                role: 'SECONDARY',
                label: 'Backup',
                account: settings.secondary
            });
        }
    } else if (primaryValid) {
        entries.push({
            role: 'PRIMARY',
            label: 'Primary Bank',
            account: settings.primary
        });
    } else if (secondaryValid) {
        entries.push({
            role: 'SECONDARY',
            label: 'Backup Bank',
            account: settings.secondary
        });
    }
    return entries;
}
function normalizeExtraCharges(items) {
    if (!Array.isArray(items) || items.length === 0) return [];
    const cleaned = [];
    items.forEach((item, idx)=>{
        if (!item || typeof item !== 'object') return;
        const label = typeof item.label === 'string' ? item.label.trim().replace(/\s+/g, ' ') : '';
        const amount = Math.max(0, Math.round(Number(item.amount) || 0));
        if (!label || amount <= 0) return;
        const id = typeof item.id === 'string' && item.id.trim() ? item.id.trim() : `chg-${Date.now()}-${idx}`;
        cleaned.push({
            id,
            label,
            amount
        });
    });
    return cleaned;
}
function getExtraChargesTotal(items) {
    if (!Array.isArray(items) || items.length === 0) return 0;
    let sum = 0;
    for (const item of items){
        const amount = Math.max(0, Math.round(Number(item?.amount) || 0));
        if (item?.label?.trim() && amount > 0) {
            sum += amount;
        }
    }
    return sum;
}
function createDefaultLateFeePolicy() {
    return {
        graceDay: 10,
        defaultLateFeeAmount: 500,
        autoApplyAfterGrace: true
    };
}
function normalizeLateFeePolicy(raw) {
    const defaults = createDefaultLateFeePolicy();
    const rawGrace = Number(raw?.graceDay);
    const graceDay = Number.isFinite(rawGrace) ? Math.min(28, Math.max(1, Math.round(rawGrace))) : defaults.graceDay;
    const rawAmount = Number(raw?.defaultLateFeeAmount);
    const defaultLateFeeAmount = Number.isFinite(rawAmount) ? Math.max(0, Math.round(rawAmount)) : defaults.defaultLateFeeAmount;
    const autoApplyAfterGrace = typeof raw?.autoApplyAfterGrace === 'boolean' ? raw.autoApplyAfterGrace : defaults.autoApplyAfterGrace;
    return {
        graceDay,
        defaultLateFeeAmount,
        autoApplyAfterGrace
    };
}
function getDateDayOfMonth(isoDate) {
    if (typeof isoDate !== 'string') return null;
    const match = isoDate.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return null;
    const day = parseInt(match[3], 10);
    return Number.isFinite(day) && day >= 1 && day <= 31 ? day : null;
}
function isPastLateFeeGracePeriod(referenceDate, graceDay = 10) {
    const day = getDateDayOfMonth(referenceDate);
    if (day === null) return false;
    const safeGrace = Math.min(28, Math.max(1, Math.round(Number(graceDay) || 10)));
    return day > safeGrace;
}
function resolveLateFeeAmount(params) {
    const policy = normalizeLateFeePolicy(params.policy);
    const dayOfMonth = getDateDayOfMonth(params.referenceDate);
    const isPastGrace = dayOfMonth !== null && dayOfMonth > policy.graceDay;
    if (params.isManualOverride) {
        return {
            lateFeeAmount: Math.max(0, Math.round(Number(params.manualOverrideAmount) || 0)),
            isPastGrace,
            graceDay: policy.graceDay,
            dayOfMonth,
            source: 'MANUAL'
        };
    }
    const autoApply = typeof params.autoApply === 'boolean' ? params.autoApply : policy.autoApplyAfterGrace;
    if (!autoApply) {
        return {
            lateFeeAmount: 0,
            isPastGrace,
            graceDay: policy.graceDay,
            dayOfMonth,
            source: 'DISABLED'
        };
    }
    if (isPastGrace) {
        return {
            lateFeeAmount: policy.defaultLateFeeAmount,
            isPastGrace: true,
            graceDay: policy.graceDay,
            dayOfMonth,
            source: 'AUTO'
        };
    }
    return {
        lateFeeAmount: 0,
        isPastGrace: false,
        graceDay: policy.graceDay,
        dayOfMonth,
        source: 'GRACE'
    };
}
function resolveVoucherAfterDueDateLateFee(slip, campusDefaultLateFeeAmount) {
    if (typeof slip.lateFeeAfterDueDate === 'number' && Number.isFinite(slip.lateFeeAfterDueDate)) {
        return Math.max(0, Math.round(slip.lateFeeAfterDueDate));
    }
    const charged = Math.max(0, Math.round(Number(slip.lateFeeAmount) || 0));
    if (slip.isLateFeeManualOverride) {
        return charged;
    }
    if (charged > 0) {
        return charged;
    }
    const fallback = Number(campusDefaultLateFeeAmount);
    return Number.isFinite(fallback) ? Math.max(0, Math.round(fallback)) : createDefaultLateFeePolicy().defaultLateFeeAmount;
}
function calculateFeeSlipTotals(slip) {
    const tuition = Math.max(0, Math.round(Number(slip.tuitionFee) || 0));
    const transport = Math.max(0, Math.round(Number(slip.transportFee) || 0));
    const other = Math.max(0, Math.round(Number(slip.otherCharges) || 0));
    const extraChargesTotal = getExtraChargesTotal(slip.extraCharges);
    const lateFeeAmount = Math.max(0, Math.round(Number(slip.lateFeeAmount) || 0));
    const baseGross = tuition + transport + other + extraChargesTotal;
    const grossTotal = baseGross + lateFeeAmount;
    const rawDiscount = Math.max(0, Math.round(Number(slip.discount) || 0));
    const discountAmount = Math.min(grossTotal, rawDiscount);
    const payableWithinDueDate = Math.max(0, baseGross - Math.min(baseGross, rawDiscount));
    const netPayable = Math.max(0, grossTotal - discountAmount);
    const paidAmount = Math.min(netPayable, Math.max(0, Math.round(Number(slip.paidAmount) || 0)));
    const balanceDue = Math.max(0, netPayable - paidAmount);
    return {
        extraChargesTotal,
        lateFeeAmount,
        grossTotal,
        discountAmount,
        payableWithinDueDate,
        netPayable,
        paidAmount,
        balanceDue
    };
}
function resolveFeeSlipPaymentState(netPayable, rawPaidAmount, requestedStatus) {
    const safeNet = Math.max(0, Math.round(netPayable));
    if (safeNet === 0) {
        return {
            status: 'PAID',
            paidAmount: 0
        };
    }
    if (requestedStatus === 'PAID') {
        return {
            status: 'PAID',
            paidAmount: safeNet
        };
    }
    if (requestedStatus === 'UNPAID') {
        return {
            status: 'UNPAID',
            paidAmount: 0
        };
    }
    const clampedPaid = Math.min(safeNet, Math.max(0, Math.round(rawPaidAmount || 0)));
    if (requestedStatus === 'PARTIAL') {
        if (clampedPaid <= 0) {
            return {
                status: 'PARTIAL',
                paidAmount: Math.min(safeNet, Math.max(1, Math.round(safeNet / 2)))
            };
        }
        if (clampedPaid >= safeNet) {
            return {
                status: 'PAID',
                paidAmount: safeNet
            };
        }
        return {
            status: 'PARTIAL',
            paidAmount: clampedPaid
        };
    }
    if (clampedPaid >= safeNet) {
        return {
            status: 'PAID',
            paidAmount: safeNet
        };
    }
    if (clampedPaid > 0) {
        return {
            status: 'PARTIAL',
            paidAmount: clampedPaid
        };
    }
    return {
        status: 'UNPAID',
        paidAmount: 0
    };
}
function getMaxFeeSlipSequence(slips) {
    let maxSeq = 1040;
    for (const s of slips){
        const match = s.slipNumber.match(/(\d{4,})$/);
        if (match) {
            const seq = parseInt(match[1], 10);
            if (Number.isFinite(seq) && seq > maxSeq) {
                maxSeq = seq;
            }
        }
    }
    return maxSeq;
}
function suggestNextFeeSlipNumber(slips) {
    const year = new Date().getFullYear();
    return `SLIP-${year}-${getMaxFeeSlipSequence(slips) + 1}`;
}
const PAYROLL_MONTH_NAMES = [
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
    'December'
];
const PAYROLL_YEAR_OPTIONS = [
    '2025',
    '2026',
    '2027'
];
const DEFAULT_PAYROLL_MONTH = 'December 2026';
function isEligibleForDriverPayslip(driver) {
    return normalizeDriverTransportType(driver.transportType, driver.vanType) === 'SCHOOL_VAN';
}
function computePayslipNetPayable(baseSalary, bonus = 0, deductions = 0, unpaidLeaveDeduction = 0, medicalAllowance = 0, pfDeduction = 0) {
    const safeBase = Math.max(0, Math.round(Number(baseSalary) || 0));
    const safeMedical = Math.max(0, Math.round(Number(medicalAllowance) || 0));
    const safeBonus = Math.max(0, Math.round(Number(bonus) || 0));
    const safePf = Math.max(0, Math.round(Number(pfDeduction) || 0));
    const safeDeductions = Math.max(0, Math.round(Number(deductions) || 0));
    const safeUnpaid = Math.max(0, Math.round(Number(unpaidLeaveDeduction) || 0));
    const grossEarnings = safeBase + safeMedical + safeBonus;
    const totalDeductions = safePf + safeUnpaid + safeDeductions;
    return Math.max(0, grossEarnings - totalDeductions);
}
function parsePayMonthParts(payMonth) {
    const parts = (payMonth || DEFAULT_PAYROLL_MONTH).trim().split(/\s+/);
    const rawMonth = parts[0] || 'December';
    const rawYear = parts[1] || '2026';
    const matchedMonth = PAYROLL_MONTH_NAMES.find((m)=>m.toLowerCase() === rawMonth.toLowerCase()) ?? 'December';
    const matchedYear = /^\d{4}$/.test(rawYear) ? rawYear : '2026';
    return {
        month: matchedMonth,
        year: matchedYear
    };
}
function buildPayMonthLabel(month, year) {
    return `${month.trim()} ${year.trim()}`;
}
const ASSOCIATE_PERMISSION_MODULES = [
    // Platform
    {
        key: 'overview',
        label: 'Overview',
        description: 'Platform dashboard summary & high-level metrics',
        group: 'Platform',
        route: '/dashboard'
    },
    {
        key: 'schools_branches',
        label: 'Schools & Branches',
        description: 'View & manage registered schools, trials, and branch campuses',
        group: 'Platform',
        route: '/dashboard/schools'
    },
    {
        key: 'subscription_plans',
        label: 'Subscription Plans',
        description: 'Configure PKR subscription plan tiers, pricing, and branch limits',
        group: 'Platform',
        route: '/dashboard/billing'
    },
    {
        key: 'payment_approvals',
        label: 'Payment Approvals',
        description: 'Review uploaded payment receipts and approve or reject renewals',
        group: 'Platform',
        route: '/dashboard/billing'
    },
    {
        key: 'payment_accounts',
        label: 'Payment Accounts',
        description: 'Manage bank, JazzCash, and EasyPaisa receiving account details',
        group: 'Platform',
        route: '/dashboard/billing'
    },
    // Academics
    {
        key: 'students',
        label: 'Students',
        description: 'View and manage enrolled student directory & profiles',
        group: 'Academics',
        route: '/dashboard/students'
    },
    {
        key: 'classes',
        label: 'Classes & Sections',
        description: 'Manage grade levels and dynamic class sections',
        group: 'Academics',
        route: '/dashboard/classes'
    },
    {
        key: 'attendance_students',
        label: 'Student Attendance',
        description: 'Daily student roll calls and attendance registers',
        group: 'Academics',
        route: '/dashboard/attendance/students'
    },
    {
        key: 'marks',
        label: 'Marks',
        description: 'Exam gradebook, scores, and report card management',
        group: 'Academics',
        route: '/dashboard/marks'
    },
    {
        key: 'homework',
        label: 'Homework',
        description: 'Monitor and publish class homework assignments',
        group: 'Academics',
        route: '/dashboard/homework'
    },
    {
        key: 'lesson_plans',
        label: 'Lesson Plans',
        description: 'Review weekly lesson plans and syllabus pacing',
        group: 'Academics',
        route: '/dashboard/lesson-plans'
    },
    {
        key: 'calendar',
        label: 'Yearly Calendar',
        description: 'Academic year events, exams, and holiday schedules',
        group: 'Academics',
        route: '/dashboard/calendar'
    },
    // Operations
    {
        key: 'fee_slips',
        label: 'Fee Vouchers',
        description: 'Issue and manage PKR student fee vouchers',
        group: 'Operations',
        route: '/dashboard/fee-slips'
    },
    {
        key: 'hr',
        label: 'HR & Staff',
        description: 'Faculty directory, staff roles, and shift timings',
        group: 'Operations',
        route: '/dashboard/hr'
    },
    {
        key: 'payroll',
        label: 'Payroll & Salaries',
        description: 'Monthly PKR payroll register and printable payslips',
        group: 'Operations',
        route: '/dashboard/payroll'
    },
    {
        key: 'attendance_employees',
        label: 'Employee Attendance',
        description: 'Staff check-in/out logs and shift attendance tracking',
        group: 'Operations',
        route: '/dashboard/attendance/employees'
    },
    {
        key: 'leaves',
        label: 'Leave Approvals',
        description: 'Review staff and student leave requests',
        group: 'Operations',
        route: '/dashboard/leaves'
    },
    {
        key: 'transport',
        label: 'Transport & Drivers',
        description: 'School vans, routes, and driver directory',
        group: 'Operations',
        route: '/dashboard/transport'
    }
];
const ASSOCIATE_PERMISSION_KEY_SET = new Set(ASSOCIATE_PERMISSION_MODULES.map((m)=>m.key));
const ASSOCIATE_BILLING_PERMISSION_KEYS = [
    'subscription_plans',
    'payment_approvals',
    'payment_accounts'
];
const ASSOCIATE_CAMPUS_PERMISSION_KEYS = [
    'schools_branches',
    'students',
    'classes',
    'attendance_students',
    'marks',
    'homework',
    'lesson_plans',
    'calendar',
    'fee_slips',
    'hr',
    'payroll',
    'attendance_employees',
    'leaves',
    'transport'
];
function normalizeAssociatePermissions(raw) {
    if (!Array.isArray(raw)) return [];
    const seen = new Set();
    const out = [];
    for (const item of raw){
        if (typeof item === 'string' && ASSOCIATE_PERMISSION_KEY_SET.has(item)) {
            const key = item;
            if (!seen.has(key)) {
                seen.add(key);
                out.push(key);
            }
        }
    }
    return out;
}
function hasAssociatePermission(user, moduleKey) {
    if (!user) return false;
    if (user.role === 'SUPER_ADMIN') return true;
    if (user.role === 'ASSOCIATE_ADMIN') {
        if (user.isActive === false) return false;
        return Array.isArray(user.associatePermissions) && user.associatePermissions.includes(moduleKey);
    }
    return false;
}
function hasAnyAssociateBillingPermission(user) {
    return ASSOCIATE_BILLING_PERMISSION_KEYS.some((k)=>hasAssociatePermission(user, k));
}
function hasAnyAssociateCampusPermission(user) {
    return ASSOCIATE_CAMPUS_PERMISSION_KEYS.some((k)=>hasAssociatePermission(user, k));
}
function getAssociateFirstAllowedRoute(permissions) {
    if (!Array.isArray(permissions) || permissions.length === 0) return '/login';
    for (const mod of ASSOCIATE_PERMISSION_MODULES){
        if (permissions.includes(mod.key)) return mod.route;
    }
    return '/login';
}
function getRoutePermissionRequirement(pathname) {
    const normalized = pathname.replace(/\/+$/, '') || '/';
    if (normalized === '/dashboard') return 'overview';
    if (normalized.startsWith('/dashboard/associate-admins')) return 'SUPER_ADMIN_ONLY';
    if (normalized.startsWith('/dashboard/schools')) return 'schools_branches';
    if (normalized.startsWith('/dashboard/billing') || normalized.startsWith('/dashboard/subscription')) {
        return 'BILLING_ANY';
    }
    if (normalized.startsWith('/dashboard/students')) return 'students';
    if (normalized.startsWith('/dashboard/classes')) return 'classes';
    if (normalized.startsWith('/dashboard/attendance/students')) return 'attendance_students';
    if (normalized.startsWith('/dashboard/marks')) return 'marks';
    if (normalized.startsWith('/dashboard/homework')) return 'homework';
    if (normalized.startsWith('/dashboard/lesson-plans')) return 'lesson_plans';
    if (normalized.startsWith('/dashboard/calendar')) return 'calendar';
    if (normalized.startsWith('/dashboard/fee-slips') || normalized.startsWith('/dashboard/fees')) {
        return 'fee_slips';
    }
    if (normalized.startsWith('/dashboard/hr')) return 'hr';
    if (normalized.startsWith('/dashboard/payroll') || normalized.startsWith('/dashboard/salaries')) {
        return 'payroll';
    }
    if (normalized.startsWith('/dashboard/attendance/employees')) return 'attendance_employees';
    if (normalized.startsWith('/dashboard/leaves')) return 'leaves';
    if (normalized.startsWith('/dashboard/transport')) return 'transport';
    return null;
}
function getAssociatePermissionLabel(key) {
    return ASSOCIATE_PERMISSION_MODULES.find((m)=>m.key === key)?.label ?? key;
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
})]);})()

//# sourceMappingURL=src_17l5-c6uhyxjz._.js.map