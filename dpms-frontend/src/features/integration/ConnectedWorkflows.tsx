"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { mockDatabase } from "@/data/mockDatabase";
import {
  canRespondToCitizenComplaints, decideOrganizationApplication, getOrganizationCitizenComplaints, getOwnApplication,
  getStaffApplications, getStaffCitizenComplaints, respondToOrganizationComplaint,
  subscribeWorkflows, workflowRevision,
} from "@/services/portal-workflows.service";

const serverSnapshot = () => -1;
const adminPanel = "rounded-admin-md border border-admin-light-outline-variant bg-admin-light-surface-container-lowest p-4 font-admin-body text-admin-body-md";
const orgPanel = "rounded-md border border-light-outline-variant bg-light-surface-card p-gutter-lg font-body text-body-md";

export function ConnectedWorkflows({ view }: { view: "staff-applications" | "staff-complaints" | "organization-application" | "organization-complaints" }) {
  const revision = useSyncExternalStore(subscribeWorkflows, workflowRevision, serverSnapshot);
  const [editing, setEditing] = useState("");
  const [message, setMessage] = useState("");
  if (revision < 0) return null;
  if (view === "staff-applications") {
    const applications = getStaffApplications();
    if (!applications.length) return null;
    return <section className={adminPanel} aria-label="Connected applications">
      <h2 className="font-admin-headline text-admin-headline-md">Portal submissions</h2>
      {applications.map((item) => <div key={item.reference} className="mt-3 flex flex-wrap items-center gap-3">
        <span>{item.reference} · {item.name} · {item.registration} · {item.status}</span>
        {item.status === "Submitted" && (["Approved", "Returned"] as const).map((decision) =>
          <button key={decision} type="button" className="rounded-admin border border-admin-light-outline-variant px-3 py-1 text-admin-light-secondary"
            onClick={() => decideOrganizationApplication(item.reference, decision)}>{decision === "Approved" ? "Approve" : "Return"}</button>)}
      </div>)}
    </section>;
  }
  if (view === "staff-complaints") {
    const complaints = getStaffCitizenComplaints();
    if (!complaints.length) return null;
    return <section className={adminPanel} aria-label="Citizen submissions">
      <h2 className="font-admin-headline text-admin-headline-md">Citizen complaints</h2>
      {complaints.map((item) => <p key={item.reference} className="mt-2">{item.reference} · {mockDatabase.organizations.find((org) => org.id === item.organizationId)?.name ?? "Organization"} · {item.category} · {item.status}</p>)}
    </section>;
  }
  if (view === "organization-application") {
    const application = getOwnApplication();
    if (!application) return null;
    return <section className={orgPanel} aria-label="Connected application">
      <h2 className="font-title text-title-md text-primary-navy">Application status</h2>
      <p>{application.reference} · {application.status}</p>
    </section>;
  }
  const complaints = getOrganizationCitizenComplaints();
  if (!complaints.length) return null;
  function respond(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = String(new FormData(event.currentTarget).get("response") ?? "");
    if (respondToOrganizationComplaint(editing, response)) { setEditing(""); setMessage("Response saved."); }
  }
  return <section className={orgPanel} aria-label="Connected complaints">
    <h2 className="font-title text-title-md text-primary-navy">Citizen complaints</h2>
    {complaints.map((item) => <div key={item.reference} className="mt-3">
      <p>{item.reference} · {item.category} · {item.status}</p>
      {item.response && <p>Response: {item.response}</p>}
      {canRespondToCitizenComplaints() && <button type="button" className="text-light-primary underline" onClick={() => { setEditing(item.reference); setMessage(""); }}>Respond</button>}
    </div>)}
    {editing && <form onSubmit={respond} className="mt-3 flex flex-col gap-2">
      <label>Response for {editing}<textarea name="response" required className="block w-full border border-light-outline-variant rounded p-2" /></label>
      <button type="submit" className="self-start rounded bg-light-primary px-3 py-2 text-white">Save response</button>
      <button type="button" onClick={() => setEditing("")} className="self-start underline">Cancel</button>
    </form>}
    {message && <p role="status">{message}</p>}
  </section>;
}
