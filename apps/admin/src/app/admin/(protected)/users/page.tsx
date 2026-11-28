"use client";
import {Eye, UserCheck, UserX} from "lucide-react";
import Link from "next/link";
import {useState} from "react";
import {Banner, Button, Column, ConfirmDialog, DataTable, EmptyState, PageHeader, SearchBox, SelectField, StatusBadge} from "@/components/ui";
import type {User} from "@/components/AdminDemoStore";
import {UC20} from "@/constants/messages";
import {UserFilter, useUserManagementController} from "@/controllers/AdminPortalUIController";
import {formatDate} from "@/theme/format";
import styles from "./users.module.css";

type PendingAction = {kind: "suspend" | "reactivate"; user: User} | null;

/** AdminPortalUI: User Accounts (FR-35 view, search, suspend, reactivate). */
export default function UsersPage() {
  const controller = useUserManagementController();
  const [filter, setFilter] = useState<UserFilter>({query: "", status: "All"});
  const [pending, setPending] = useState<PendingAction>(null);
  const [working, setWorking] = useState(false);
  const [banner, setBanner] = useState<{tone: "success" | "danger"; message: string} | null>(null);
  const users = controller.listUsers(filter);

  const columns: Column<User>[] = [
    {key: "name", header: "Display name", strong: true, render: user => user.name},
    {key: "email", header: "Email", render: user => user.email},
    {key: "phone", header: "Mobile number", muted: true, render: user => user.phone},
    {key: "status", header: "Status", render: user => <StatusBadge tone={user.status === "Active" ? "success" : "danger"} label={user.status} />},
    {key: "registered", header: "Registered", muted: true, render: user => formatDate(user.createdAt)},
    {
      key: "actions", header: "Actions", align: "right", width: "16rem", render: user => (
        <div className={styles.actions}>
          <Link className={styles.viewLink} href={`/admin/users/${user.id}`}><Eye size={16} aria-hidden />View</Link>
          {user.status === "Active"
            ? <Button small wide variant="ghost" icon={UserX} onClick={() => setPending({kind: "suspend", user})}>Suspend</Button>
            : <Button small wide variant="ghost" icon={UserCheck} onClick={() => setPending({kind: "reactivate", user})}>Reactivate</Button>}
        </div>
      ),
    },
  ];

  async function confirm(reason: string) {
    if (!pending) return;
    setWorking(true);
    const outcome = pending.kind === "suspend" ? await controller.suspendUser(pending.user, reason) : await controller.reactivateUser(pending.user);
    setWorking(false);
    setPending(null);
    setBanner(outcome.ok ? {tone: "success", message: outcome.message ?? ""} : {tone: "danger", message: outcome.message});
  }

  const shown = users.length === controller.totalUsers ? `${users.length} users` : `${users.length} of ${controller.totalUsers} users`;

  return (
    <>
      <PageHeader title="User Accounts" subtitle="View, search, suspend and reactivate user accounts. Private budgets, savings and transactions are not shown." />
      {banner ? <div className={styles.banner}><Banner tone={banner.tone} message={banner.message} onClose={() => setBanner(null)} /></div> : null}
      <DataTable
        rows={users}
        columns={columns}
        rowKey={user => user.id}
        countLabel={shown}
        toolbar={<>
          <SearchBox label="Search users" placeholder="Search by name, email or mobile number" value={filter.query} onChange={query => setFilter(current => ({...current, query}))} />
          <SelectField label="Filter by status" value={filter.status} onChange={status => setFilter(current => ({...current, status: status as UserFilter["status"]}))}
            options={[{value: "All", label: "All statuses"}, {value: "Active", label: "Active"}, {value: "Suspended", label: "Suspended"}]} />
        </>}
        empty={<EmptyState title={UC20.M4}
          action={<Button variant="secondary" onClick={() => setFilter({query: "", status: "All"})}>Clear search</Button>} />}
      />
      <ConfirmDialog
        open={pending?.kind === "suspend"}
        title={`Suspend ${pending?.user.name ?? ""}?`}
        message={UC20.M1}
        confirmLabel="Suspend account" danger loading={working}
        reasonLabel="Reason for suspension (required)" reasonRequiredMessage={UC20.M5}
        onCancel={() => setPending(null)} onConfirm={confirm} />
      <ConfirmDialog
        open={pending?.kind === "reactivate"}
        title={`Reactivate ${pending?.user.name ?? ""}?`}
        confirmLabel="Reactivate account" loading={working}
        onCancel={() => setPending(null)} onConfirm={confirm} />
    </>
  );
}
