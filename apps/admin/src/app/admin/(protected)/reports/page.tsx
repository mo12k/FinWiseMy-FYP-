"use client";
import {Download, Receipt, UserCheck, UserPlus, Users, UserX, Wallet} from "lucide-react";
import {useState} from "react";
import type {PeriodKind, TransactionRow} from "@/components/AdminDemoStore";
import {Banner, Button, Column, DataTable, EmptyState, PageHeader, SegmentedControl, SelectField, StatCard, StatGrid} from "@/components/ui";
import {UC23} from "@/constants/messages";
import {ReportType, useReportController} from "@/controllers/AdminPortalUIController";
import {formatRM} from "@/theme/format";

const columns: Column<TransactionRow>[] = [
  {key: "type", header: "Transaction type", strong: true, render: row => row.type},
  {key: "count", header: "Number of transactions", render: row => row.count},
  {key: "total", header: "Total value", align: "right", render: row => formatRM(row.total)},
];

/** AdminPortalUI: System Report (UC-23, FR-38). Aggregated counts and totals only. */
export default function ReportsPage() {
  const controller = useReportController();
  const [type, setType] = useState<ReportType>("users");
  const [kind, setKind] = useState<PeriodKind>("Month");
  const [period, setPeriod] = useState(controller.periods("Month")[0]);
  const [error, setError] = useState("");
  const report = controller.loadReport(type, period);

  const changeKind = (next: string) => {
    setKind(next as PeriodKind);
    setPeriod(controller.periods(next as PeriodKind)[0]);
    setError("");
  };

  /** UC-23 A3: Export CSV downloads what is on screen. A4: if it fails, show M2 and stay here. */
  function exportCsv() {
    setError("");
    const result = controller.exportCsv(type, period);
    if (!result.ok) return setError(result.message);
    try {
      const url = URL.createObjectURL(new Blob([result.csv], {type: "text/csv;charset=utf-8"}));
      const link = document.createElement("a");
      link.href = url;
      link.download = result.filename;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setError(UC23.M2);
    }
  }

  return (
    <>
      <PageHeader title="System Report" subtitle="Aggregated counts and totals for a day, month or quarter. Individual users' records are never shown."
        actions={<Button variant="secondary" icon={Download} disabled={report.kind === "empty"} onClick={exportCsv}>Export CSV</Button>} />
      {error ? <div style={{marginBottom: "var(--space-lg)"}}><Banner tone="danger" message={error} onClose={() => setError("")} /></div> : null}
      <div style={{display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--space-md)", marginBottom: "var(--space-lg)"}}>
        <SegmentedControl label="Report" value={type} onChange={value => { setType(value as ReportType); setError(""); }}
          options={[{value: "users", label: "User Statistics", icon: Users}, {value: "transactions", label: "Transaction Statistics", icon: Receipt}]} />
        <SelectField label="Period type" value={kind} onChange={changeKind} options={controller.periodKinds.map(item => ({value: item, label: item}))} />
        <SelectField label="Period" value={period} onChange={value => { setPeriod(value); setError(""); }} options={controller.periods(kind).map(item => ({value: item, label: item}))} />
      </div>
      {report.kind === "empty" ? (
        <DataTable rows={[]} columns={columns} rowKey={() => ""} empty={<EmptyState title={report.message} />} />
      ) : report.kind === "users" ? (
        <StatGrid>
          <StatCard label="Registered accounts" value={report.stats.registered} icon={Users} />
          <StatCard label="Newly registered" value={report.stats.newlyRegistered} icon={UserPlus} tone="info" />
          <StatCard label="Active accounts" value={report.stats.active} icon={UserCheck} tone="success" hint="Signed in at least once in the period" />
          <StatCard label="Suspended accounts" value={report.stats.suspended} icon={UserX} tone="danger" />
        </StatGrid>
      ) : (
        <>
          <StatGrid>
            <StatCard label="Confirmed transactions" value={report.count} icon={Receipt} />
            <StatCard label="Total value" value={formatRM(report.total)} icon={Wallet} tone="info" hint="Confirmed transactions only" />
          </StatGrid>
          <DataTable rows={report.rows} columns={columns} rowKey={row => row.type} empty={null} />
        </>
      )}
    </>
  );
}
