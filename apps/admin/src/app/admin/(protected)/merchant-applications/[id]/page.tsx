"use client";
import {Check, X} from "lucide-react";
import {useParams} from "next/navigation";
import {useState} from "react";
import {Banner, BackLink, Button, ConfirmDialog, DetailList, EmptyState, LinkButton, PageHeader, Section, StatusBadge, TwoColumn} from "@/components/ui";
import {UC21} from "@/constants/messages";
import {useMerchantApplicationController} from "@/controllers/AdminPortalUIController";

const tone = {Pending: "warning", Approved: "success", Rejected: "danger"} as const;

/** AdminPortalUI: Merchant application details (UC-21 steps 5 to 10, A1 to A3). */
export default function ApplicationDetailsPage() {
  const params = useParams<{id: string}>();
  const controller = useMerchantApplicationController();
  const [dialog, setDialog] = useState<"approve" | "reject" | null>(null);
  const [working, setWorking] = useState(false);
  const [banner, setBanner] = useState<{tone: "success" | "danger"; message: string} | null>(null);
  const found = controller.getApplication(params.id);

  if (!found) {
    return (
      <>
        <BackLink href="/admin/merchant-applications">Merchant Applications</BackLink>
        <EmptyState title="Application not found" message="It may have been removed." action={<LinkButton href="/admin/merchant-applications">Back to applications</LinkButton>} />
      </>
    );
  }
  const {application, applicant} = found;

  async function decide(reason: string) {
    setWorking(true);
    const outcome = dialog === "approve" ? await controller.approve(application.id) : await controller.reject(application.id, reason);
    setWorking(false);
    setDialog(null);
    setBanner({tone: outcome.ok ? "success" : "danger", message: outcome.ok ? outcome.message ?? "" : outcome.message});
  }

  return (
    <>
      <BackLink href="/admin/merchant-applications">Merchant Applications</BackLink>
      <PageHeader title={application.business} subtitle={`Submitted by ${application.applicant} on ${application.submitted}`}
        actions={application.status === "Pending" ? (
          <>
            <Button variant="danger" icon={X} onClick={() => setDialog("reject")}>Reject</Button>
            <Button icon={Check} onClick={() => setDialog("approve")}>Approve</Button>
          </>
        ) : undefined} />
      {banner ? <div style={{marginBottom: "var(--space-lg)"}}><Banner tone={banner.tone} message={banner.message} onClose={() => setBanner(null)} /></div> : null}
      <TwoColumn>
        <Section title="Business details" description="What the applicant submitted.">
          <DetailList items={[
            {label: "Business name", value: application.business},
            {label: "Business type", value: application.type},
            {label: "Business category", value: application.category},
            {label: "Status", value: <StatusBadge tone={tone[application.status]} label={application.status} />},
            ...(application.reason ? [{label: "Reason for rejection", value: application.reason}] : []),
          ]} />
        </Section>
        <Section title="Applicant" description="Contact details come from the applicant's profile.">
          <DetailList items={[
            {label: "Name", value: application.applicant},
            {label: "Email", value: applicant?.email ?? "Not available"},
            {label: "Mobile number", value: applicant?.phone ?? "Not available"},
          ]} />
        </Section>
      </TwoColumn>
      <ConfirmDialog open={dialog === "approve"} title={UC21.M1} confirmLabel="Approve" loading={working} onCancel={() => setDialog(null)} onConfirm={decide} />
      <ConfirmDialog open={dialog === "reject"} title="Reject application" confirmLabel="Reject" danger loading={working}
        reasonLabel="Reason for rejection (required)" reasonRequiredMessage={UC21.M4} onCancel={() => setDialog(null)} onConfirm={decide} />
    </>
  );
}
