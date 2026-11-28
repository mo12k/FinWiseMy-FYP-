"use client";
import {FileCheck2, Store, UserCheck, Users} from "lucide-react";
import {EmptyState, LinkButton, ListRow, PageHeader, Section, StatCard, StatGrid, StatusBadge, TwoColumn} from "@/components/ui";
import {useOverviewController} from "@/controllers/AdminPortalUIController";

/** AdminPortalUI: portal home page. Counts and the review queue only, never private financial records. */
export default function OverviewPage() {
  const overview = useOverviewController();
  return (
    <>
      <PageHeader title="Overview" subtitle="A quick look at accounts and merchant applications." />
      <StatGrid>
        <StatCard label="Total users" value={overview.totalUsers} icon={Users} />
        <StatCard label="Active users" value={overview.activeUsers} icon={UserCheck} tone="success" hint={`${overview.suspendedUsers} suspended`} />
        <StatCard label="Pending applications" value={overview.pendingApplications.length} icon={FileCheck2} tone="warning" />
        <StatCard label="Approved merchants" value={overview.approvedMerchants} icon={Store} tone="info" />
      </StatGrid>
      <TwoColumn>
        <Section title="Needs your review" description="Merchant applications waiting for a decision."
          actions={<LinkButton href="/admin/merchant-applications" small>All applications</LinkButton>}>
          {overview.pendingApplications.length === 0
            ? <EmptyState title="Nothing to review" message="All merchant applications have been decided." />
            : overview.pendingApplications.map(item => (
              <ListRow key={item.id} title={item.business} subtitle={`${item.applicant} · submitted ${item.submitted}`}
                trailing={<LinkButton href={`/admin/merchant-applications/${item.id}`} small variant="primary">Review</LinkButton>} />
            ))}
        </Section>
        <Section title="Recent decisions" description="Status only. Private budgets, savings and transactions are never shown."
          actions={<LinkButton href="/admin/reports" small>System report</LinkButton>}>
          {overview.recentDecisions.length === 0
            ? <EmptyState title="No decisions yet" message="Approved and rejected applications will appear here." />
            : overview.recentDecisions.map(item => (
              <ListRow key={item.id} title={item.business} subtitle={item.applicant}
                trailing={<StatusBadge tone={item.status === "Approved" ? "success" : "danger"} label={item.status} />} />
            ))}
        </Section>
      </TwoColumn>
    </>
  );
}
