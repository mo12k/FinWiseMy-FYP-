"use client";
import {createContext, PropsWithChildren, useContext, useMemo, useState} from "react";

/**
 * PLACEHOLDER data for the admin prototype (in memory, resets on reload).
 * Pages must not use this directly: they go through the controllers in
 * AdminPortalUIController.ts, which will call the NestJS AdminController once the API is connected.
 */
export type UserStatus = "Active" | "Suspended";
export type User = {id: string; name: string; email: string; phone: string; status: UserStatus; createdAt: string; suspensionReason?: string; isMerchant: boolean};
export type ApplicationStatus = "Pending" | "Approved" | "Rejected";
/** Contact details are NOT stored on the application: they come from the applicant's profile (UC-07 C4) via userId. */
export type Application = {id: string; userId: string; applicant: string; business: string; type: string; category: string; submitted: string; status: ApplicationStatus; reason?: string};
export type Merchant = {id: string; business: string; owner: string};
/** UC-22: default allocation (whole percentages) and the minimum savings percentage. */
export type GuidanceRules = {needs: number; wants: number; savings: number; minSavings: number};

type Store = {
  users: User[]; applications: Application[]; merchants: Merchant[]; guidance: GuidanceRules;
  setUserStatus: (id: string, status: UserStatus, reason?: string) => void;
  approve: (id: string) => void; reject: (id: string, reason: string) => void;
  setGuidance: (rules: GuidanceRules) => void;
};
const Context = createContext<Store | undefined>(undefined);

const seedUsers: User[] = [
  {id: "u1", name: "Demo User", email: "demo.user@example.com", phone: "+60123456789", status: "Active", createdAt: "2026-11-01", isMerchant: false},
  {id: "u2", name: "Aisyah Rahman", email: "aisyah.r@example.com", phone: "+60198765432", status: "Active", createdAt: "2026-11-05", isMerchant: false},
  {id: "u3", name: "Tan Wei Ming", email: "weiming.tan@example.com", phone: "+60162233445", status: "Active", createdAt: "2026-10-28", isMerchant: true},
  {id: "u4", name: "Kavitha Subramaniam", email: "kavitha.s@example.com", phone: "+60173344556", status: "Active", createdAt: "2026-10-22", isMerchant: false},
  {id: "u5", name: "Suspended Test User", email: "suspended.user@example.com", phone: "+60124455667", status: "Suspended", createdAt: "2026-10-20", suspensionReason: "Repeated failed payment disputes (test record).", isMerchant: false},
  {id: "u6", name: "Muhammad Hafiz", email: "hafiz.m@example.com", phone: "+601123456789", status: "Active", createdAt: "2026-10-15", isMerchant: false},
  {id: "u7", name: "Lim Mei Ling", email: "meiling.lim@example.com", phone: "+60135566778", status: "Active", createdAt: "2026-10-09", isMerchant: true},
  {id: "u8", name: "Nurul Izzah", email: "nurul.izzah@example.com", phone: "+60146677889", status: "Active", createdAt: "2026-09-30", isMerchant: false},
];
const seedApplications: Application[] = [
  {id: "a1", userId: "u2", applicant: "Aisyah Rahman", business: "Aisyah Kitchen", type: "Sole proprietorship", category: "Food & Beverage", submitted: "18/11/2026", status: "Pending"},
  {id: "a2", userId: "u6", applicant: "Muhammad Hafiz", business: "Rejected Demo Trading", type: "Partnership", category: "Services", submitted: "12/11/2026", status: "Rejected", reason: "Business details were incomplete."},
  {id: "a3", userId: "u4", applicant: "Kavitha Subramaniam", business: "Kavitha Crafts", type: "Sole proprietorship", category: "Retail", submitted: "25/11/2026", status: "Pending"},
];
const seedMerchants: Merchant[] = [{id: "MY-M-00042", business: "Demo Shop", owner: "Tan Wei Ming"}];
const seedGuidance: GuidanceRules = {needs: 50, wants: 30, savings: 20, minSavings: 10}; // UC-22: initially 50/30/20 and 10%

export function AdminDemoStore({children}: PropsWithChildren) {
  const [users, setUsers] = useState(seedUsers);
  const [applications, setApplications] = useState(seedApplications);
  const [merchants, setMerchants] = useState(seedMerchants);
  const [guidance, setGuidance] = useState(seedGuidance);
  const value = useMemo<Store>(() => ({
    users, applications, merchants, guidance, setGuidance,
    setUserStatus: (id, status, reason) =>
      setUsers(current => current.map(user => user.id === id ? {...user, status, suspensionReason: status === "Suspended" ? reason : undefined} : user)),
    approve: id => {
      const app = applications.find(item => item.id === id);
      setApplications(current => current.map(item => item.id === id ? {...item, status: "Approved", reason: undefined} : item));
      if (app && !merchants.some(item => item.business === app.business)) {
        setMerchants(current => [...current, {id: `MY-M-${String(current.length + 43).padStart(5, "0")}`, business: app.business, owner: app.applicant}]);
        setUsers(current => current.map(user => user.id === app.userId ? {...user, isMerchant: true} : user));
      }
    },
    reject: (id, reason) => setApplications(current => current.map(item => item.id === id ? {...item, status: "Rejected", reason} : item)),
  }), [users, applications, merchants, guidance]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useAdminDemo() {
  const value = useContext(Context);
  if (!value) throw new Error("useAdminDemo must be inside AdminDemoStore");
  return value;
}

/* ---------- Placeholder report figures (UC-23). Aggregated counts and totals only. ---------- */
export type PeriodKind = "Day" | "Month" | "Quarter";
export const PLACEHOLDER_PERIODS: Record<PeriodKind, string[]> = {
  Day: ["28/11/2026", "27/11/2026", "26/11/2026"],
  Month: ["November 2026", "October 2026", "September 2026"],
  Quarter: ["Q4 2026", "Q3 2026", "Q2 2026"],
};
export type UserStatistics = {registered: number; newlyRegistered: number; active: number; suspended: number};
export type TransactionRow = {type: string; count: number; total: number};
/** A period missing from these tables has no data, so the report shows UC-23 M1. */
export const PLACEHOLDER_USER_STATS: Record<string, UserStatistics> = {
  "28/11/2026": {registered: 8, newlyRegistered: 0, active: 5, suspended: 1},
  "27/11/2026": {registered: 8, newlyRegistered: 1, active: 6, suspended: 1},
  "November 2026": {registered: 8, newlyRegistered: 2, active: 7, suspended: 1},
  "October 2026": {registered: 6, newlyRegistered: 4, active: 5, suspended: 1},
  "Q4 2026": {registered: 8, newlyRegistered: 6, active: 8, suspended: 1},
  "Q3 2026": {registered: 2, newlyRegistered: 2, active: 2, suspended: 0},
};
export const PLACEHOLDER_TRANSACTION_STATS: Record<string, TransactionRow[]> = {
  "28/11/2026": [{type: "Wallet top-up", count: 3, total: 450}, {type: "Transfer", count: 2, total: 120.5}, {type: "QR payment", count: 6, total: 212.8}],
  "27/11/2026": [{type: "Wallet top-up", count: 4, total: 600}, {type: "Transfer", count: 1, total: 75}, {type: "QR payment", count: 9, total: 340.2}],
  "November 2026": [{type: "Wallet top-up", count: 41, total: 6150}, {type: "Transfer", count: 18, total: 2310.4}, {type: "QR payment", count: 96, total: 3874.9}],
  "October 2026": [{type: "Wallet top-up", count: 33, total: 4980}, {type: "Transfer", count: 12, total: 1450}, {type: "QR payment", count: 71, total: 2988.35}],
  "Q4 2026": [{type: "Wallet top-up", count: 74, total: 11130}, {type: "Transfer", count: 30, total: 3760.4}, {type: "QR payment", count: 167, total: 6863.25}],
  "Q3 2026": [{type: "Wallet top-up", count: 5, total: 700}, {type: "Transfer", count: 1, total: 50}, {type: "QR payment", count: 8, total: 310.6}],
};
