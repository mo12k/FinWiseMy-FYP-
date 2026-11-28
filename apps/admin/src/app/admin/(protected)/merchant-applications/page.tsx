"use client";
import {Eye} from "lucide-react";
import {useState} from "react";
import {Button, Column, DataTable, EmptyState, LinkButton, PageHeader, SearchBox, SelectField, StatusBadge} from "@/components/ui";
import type {Application} from "@/components/AdminDemoStore";
import {ApplicationFilter, useMerchantApplicationController} from "@/controllers/AdminPortalUIController";

const tone = {Pending: "warning", Approved: "success", Rejected: "danger"} as const;

/** AdminPortalUI: Merchant Applications list (UC-21 steps 1 to 4). */
export default function MerchantApplicationsPage() {
  const controller = useMerchantApplicationController();
  const [filter, setFilter] = useState<ApplicationFilter>({query: "", status: "All"});
  const applications = controller.listApplications(filter);

  const columns: Column<Application>[] = [
    {key: "applicant", header: "Applicant", render: item => item.applicant},
    {key: "business", header: "Business name", strong: true, render: item => item.business},
    {key: "submitted", header: "Submitted", muted: true, render: item => item.submitted},
    {key: "status", header: "Status", render: item => <StatusBadge tone={tone[item.status]} label={item.status} />},
    {
      key: "actions", header: "Actions", align: "right", width: "10rem",
      render: item => <LinkButton href={`/admin/merchant-applications/${item.id}`} small wide variant={item.status === "Pending" ? "secondary" : "ghost"} icon={Eye}>{item.status === "Pending" ? "Review" : "View"}</LinkButton>,
    },
  ];
  const shown = applications.length === controller.totalApplications ? `${applications.length} applications` : `${applications.length} of ${controller.totalApplications} applications`;

  return (
    <>
      <PageHeader title="Merchant Applications" subtitle="Review requests to become a merchant. Approval is an internal prototype process, not real business verification." />
      <DataTable
        rows={applications} columns={columns} rowKey={item => item.id} countLabel={shown}
        toolbar={<>
          <SearchBox label="Search applications" placeholder="Search by applicant or business name" value={filter.query} onChange={query => setFilter(current => ({...current, query}))} />
          <SelectField label="Filter by status" value={filter.status} onChange={status => setFilter(current => ({...current, status: status as ApplicationFilter["status"]}))}
            options={[{value: "All", label: "All statuses"}, {value: "Pending", label: "Pending"}, {value: "Approved", label: "Approved"}, {value: "Rejected", label: "Rejected"}]} />
        </>}
        empty={<EmptyState title="No applications found" message="Try a different search or status." action={<Button variant="secondary" onClick={() => setFilter({query: "", status: "All"})}>Clear search</Button>} />}
      />
    </>
  );
}
