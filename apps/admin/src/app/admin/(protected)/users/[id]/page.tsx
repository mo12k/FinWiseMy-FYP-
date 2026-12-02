"use client";
import {ShieldCheck, UserCheck, UserX} from "lucide-react";
import {useParams} from "next/navigation";
import {useState} from "react";
import {BackLink, Banner, Button, ConfirmDialog, DetailList, EmptyState, LinkButton, PageHeader, Section, StatusBadge, TwoColumn} from "@/components/ui";
import {UC20} from "@/constants/messages";
import {useUserManagementController} from "@/controllers/AdminPortalUIController";
import {formatDate} from "@/theme/format";

/** AdminPortalUI: user account details (UC-20 step 6). No passwords or personal financial records. */
export default function UserDetailsPage() {
  const params = useParams<{id: string}>();
  const controller = useUserManagementController();
  const [dialog, setDialog] = useState<"suspend" | "reactivate" | null>(null);
  const [working, setWorking] = useState(false);
  const [banner, setBanner] = useState<{tone: "success" | "danger"; message: string} | null>(null);
  const user = controller.getUser(params.id);

  if (!user) {
    return (
      <>
        <BackLink href="/admin/users">User Accounts</BackLink>
        <EmptyState title="Account not found" message="It may have been removed." action={<LinkButton href="/admin/users">Back to User Accounts</LinkButton>} />
      </>
    );
  }
  const account = user;

  async function confirm(reason: string) {
    setWorking(true);
    const outcome = dialog === "suspend" ? await controller.suspendUser(account, reason) : await controller.reactivateUser(account);
    setWorking(false);
    setDialog(null);
    setBanner({tone: outcome.ok ? "success" : "danger", message: outcome.ok ? outcome.message ?? "" : outcome.message});
  }

  return (
    <>
      <BackLink href="/admin/users">User Accounts</BackLink>
      <PageHeader title={account.name} subtitle={account.email}
        actions={account.status === "Active"
          ? <Button variant="danger" icon={UserX} onClick={() => setDialog("suspend")}>Suspend Account</Button>
          : <Button icon={UserCheck} onClick={() => setDialog("reactivate")}>Reactivate Account</Button>} />
      {banner ? <div style={{marginBottom: "var(--space-lg)"}}><Banner tone={banner.tone} message={banner.message} onClose={() => setBanner(null)} /></div> : null}
      <TwoColumn>
        <Section title="Account details">
          <DetailList items={[
            {label: "Display name", value: account.name},
            {label: "Email", value: account.email},
            {label: "Mobile number", value: account.phone},
            {label: "Account status", value: <StatusBadge tone={account.status === "Active" ? "success" : "danger"} label={account.status} />},
            {label: "Roles", value: account.isMerchant ? "User, Merchant" : "User"},
            {label: "Registered", value: formatDate(account.createdAt)},
            ...(account.suspensionReason ? [{label: "Reason for suspension", value: account.suspensionReason}] : []),
          ]} />
        </Section>
        <Section title="Data visibility" description="What administrators can and cannot see.">
          <DetailList items={[{label: "Passwords and wallet PINs", value: <StatusBadge tone="neutral" label="Never shown" />}, {label: "Individual financial records", value: <StatusBadge tone="neutral" label="Never shown" />}]} />
          <p style={{marginTop: "var(--space-md)", display: "flex", gap: "var(--space-xs)", alignItems: "center", color: "var(--color-text-muted)", fontSize: "var(--font-sm)"}}><ShieldCheck size={16} aria-hidden />Only account details are shown on this page.</p>
        </Section>
      </TwoColumn>
      <ConfirmDialog open={dialog === "suspend"} title={`Suspend ${account.name}?`} message={UC20.M1} confirmLabel="Suspend account" danger loading={working}
        reasonLabel="Reason for suspension (required)" reasonRequiredMessage={UC20.M5} onCancel={() => setDialog(null)} onConfirm={confirm} />
      <ConfirmDialog open={dialog === "reactivate"} title={`Reactivate ${account.name}?`} confirmLabel="Reactivate account" loading={working} onCancel={() => setDialog(null)} onConfirm={confirm} />
    </>
  );
}
