"use client";
import {useRouter} from "next/navigation";
import {useMemo} from "react";
import {UC18, UC20, UC21, UC22, UC23} from "@/constants/messages";
import {
  Application, ApplicationStatus, GuidanceRules, PeriodKind, PLACEHOLDER_PERIODS, PLACEHOLDER_TRANSACTION_STATS, PLACEHOLDER_USER_STATS,
  TransactionRow, useAdminDemo, User, UserStatistics, UserStatus,
} from "@/components/AdminDemoStore";
import {formatRM} from "@/theme/format";

/**
 * AdminPortalUIController (brief §3): handles AdminPortalUI page events, does simple form checks,
 * calls the backend and tells the page what to show. No business rules here.
 *
 * PLACEHOLDER: answers come from in-memory data. When the API is connected, only the bodies of
 * these methods change (they will call AdminController); the pages stay the same.
 *
 * Placeholder administrator login: see docs/test-checklist-account.md. These values live ONLY in this
 * placeholder controller and that checklist. They must never become real accounts.
 */
export const PLACEHOLDER_ADMIN = {email: "admin@finwisemy.my", password: "Admin#1234", name: "Demo Administrator", delayMs: 500} as const;

export type Outcome = {ok: true; message?: string} | {ok: false; message: string; field?: string};
export type UserFilter = {query: string; status: "All" | UserStatus};
export type ApplicationFilter = {query: string; status: "All" | ApplicationStatus};

const wait = () => new Promise(resolve => setTimeout(resolve, PLACEHOLDER_ADMIN.delayMs));

/** UC-18 / UC-19: Administrator logs in and out. Works outside the signed-in area, so it needs no store. */
export function useAdminAuthController() {
  const router = useRouter();
  return useMemo(() => ({
    async logIn(email: string, password: string): Promise<Outcome> {
      if (!email.trim() || !password) return {ok: false, message: UC18.M3};
      await wait();
      const valid = email.trim().toLowerCase() === PLACEHOLDER_ADMIN.email && password === PLACEHOLDER_ADMIN.password;
      if (!valid) return {ok: false, message: UC18.M1};
      const response = await fetch("/api/demo-auth", {method: "POST"});
      if (!response.ok) return {ok: false, message: UC18.M1};
      router.push("/admin");
      router.refresh();
      return {ok: true};
    },
    /** FR-34 / UC-19: ends the session straight away. The report has no confirmation step for administrators. */
    async logOut(): Promise<void> {
      await fetch("/api/demo-auth", {method: "DELETE"});
      router.replace("/admin/login");
      router.refresh();
    },
    administratorName: PLACEHOLDER_ADMIN.name,
  }), [router]);
}

/** Overview (portal home page): counts and the review queue. Aggregates only. */
export function useOverviewController() {
  const store = useAdminDemo();
  return useMemo(() => ({
    totalUsers: store.users.length,
    activeUsers: store.users.filter(user => user.status === "Active").length,
    suspendedUsers: store.users.filter(user => user.status === "Suspended").length,
    approvedMerchants: store.merchants.length,
    pendingApplications: store.applications.filter(item => item.status === "Pending"),
    recentDecisions: store.applications.filter(item => item.status !== "Pending"),
  }), [store]);
}

/** UC-20 (FR-35) Manage user accounts: view, search, suspend, reactivate. */
export function useUserManagementController() {
  const store = useAdminDemo();
  return useMemo(() => ({
    listUsers(filter: UserFilter): User[] {
      const query = filter.query.trim().toLowerCase();
      return store.users
        .filter(user => filter.status === "All" || user.status === filter.status)
        .filter(user => !query || [user.name, user.email, user.phone].some(value => value.toLowerCase().includes(query)));
    },
    getUser(id: string): User | undefined {
      return store.users.find(user => user.id === id);
    },
    totalUsers: store.users.length,
    async suspendUser(user: User, reason: string): Promise<Outcome> {
      if (!reason.trim()) return {ok: false, message: UC20.M5, field: "reason"};
      await wait();
      store.setUserStatus(user.id, "Suspended", reason.trim());
      return {ok: true, message: UC20.M2};
    },
    async reactivateUser(user: User): Promise<Outcome> {
      await wait();
      store.setUserStatus(user.id, "Active");
      return {ok: true, message: UC20.M3};
    },
  }), [store]);
}

/** UC-21 (FR-36) Review merchant applications. */
export function useMerchantApplicationController() {
  const store = useAdminDemo();
  return useMemo(() => ({
    listApplications(filter: ApplicationFilter): Application[] {
      const query = filter.query.trim().toLowerCase();
      return store.applications
        .filter(item => filter.status === "All" || item.status === filter.status)
        .filter(item => !query || [item.applicant, item.business].some(value => value.toLowerCase().includes(query)));
    },
    totalApplications: store.applications.length,
    /** The application plus the applicant's email and phone from their profile (UC-21 step 6, UC-07 C4). */
    getApplication(id: string): {application: Application; applicant?: User} | undefined {
      const application = store.applications.find(item => item.id === id);
      return application ? {application, applicant: store.users.find(user => user.id === application.userId)} : undefined;
    },
    async approve(id: string): Promise<Outcome> {
      await wait();
      if (store.applications.find(item => item.id === id)?.status !== "Pending") return {ok: false, message: UC21.M5};
      store.approve(id);
      return {ok: true, message: UC21.M2};
    },
    async reject(id: string, reason: string): Promise<Outcome> {
      if (!reason.trim()) return {ok: false, message: UC21.M4, field: "reason"};
      await wait();
      if (store.applications.find(item => item.id === id)?.status !== "Pending") return {ok: false, message: UC21.M5};
      store.reject(id, reason.trim());
      return {ok: true, message: UC21.M3};
    },
  }), [store]);
}

/** UC-22 (FR-37) Configure guidance rules. Values arrive as text from the form. */
export type GuidanceForm = Record<keyof GuidanceRules, string>;
export function useGuidanceRulesController() {
  const store = useAdminDemo();
  return useMemo(() => ({
    current: store.guidance,
    async save(form: GuidanceForm): Promise<Outcome> {
      const names = ["needs", "wants", "savings", "minSavings"] as const;
      const bad = names.find(name => !/^\d+$/.test(form[name].trim()));
      if (bad) return {ok: false, message: UC22.M2, field: bad};
      const rules: GuidanceRules = {needs: Number(form.needs), wants: Number(form.wants), savings: Number(form.savings), minSavings: Number(form.minSavings)};
      if (rules.needs + rules.wants + rules.savings !== 100) return {ok: false, message: UC22.M3, field: "total"};
      if (rules.savings < rules.minSavings) return {ok: false, message: UC22.M4, field: "savings"};
      await wait();
      store.setGuidance(rules);
      return {ok: true, message: UC22.M1};
    },
  }), [store]);
}

/** UC-23 (FR-38) View system report. Only aggregated counts and totals, never individual records. */
export type ReportType = "users" | "transactions";
export type ReportResult =
  | {kind: "empty"; message: string}
  | {kind: "users"; stats: UserStatistics}
  | {kind: "transactions"; rows: TransactionRow[]; count: number; total: number};

const csvField = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;

function loadReport(type: ReportType, period: string): ReportResult {
  if (type === "users") {
    const stats = PLACEHOLDER_USER_STATS[period];
    return stats ? {kind: "users", stats} : {kind: "empty", message: UC23.M1};
  }
  const rows = PLACEHOLDER_TRANSACTION_STATS[period];
  return rows ? {kind: "transactions", rows, count: rows.reduce((sum, row) => sum + row.count, 0), total: rows.reduce((sum, row) => sum + row.total, 0)} : {kind: "empty", message: UC23.M1};
}

export function useReportController() {
  return useMemo(() => ({
    periodKinds: Object.keys(PLACEHOLDER_PERIODS) as PeriodKind[],
    periods: (kind: PeriodKind) => PLACEHOLDER_PERIODS[kind],
    loadReport,
    /** A3: the CSV text of the report that is on screen. A failure gives UC-23 M2 and the page stays on the report. */
    exportCsv(type: ReportType, period: string): {ok: true; filename: string; csv: string} | {ok: false; message: string} {
      const report = loadReport(type, period);
      if (report.kind === "empty") return {ok: false, message: UC23.M2};
      const lines = report.kind === "users"
        ? [["Measure", "Number of accounts"], ["Registered accounts", report.stats.registered], ["Newly registered accounts", report.stats.newlyRegistered], ["Active accounts", report.stats.active], ["Suspended accounts", report.stats.suspended]]
        : [["Transaction type", "Number of transactions", "Total value"], ...report.rows.map(row => [row.type, row.count, formatRM(row.total)])];
      const safePeriod = period.replace(/[^A-Za-z0-9]+/g, "-");
      return {ok: true, filename: `${type === "users" ? "user" : "transaction"}-statistics-${safePeriod}.csv`, csv: lines.map(line => line.map(csvField).join(",")).join("\r\n")};
    },
  }), []);
}
