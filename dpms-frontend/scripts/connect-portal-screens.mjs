import fs from "node:fs";

const screens = [
  ["admin", "Admin09OrganizationSubmissionApprovalQueue", "staff-applications"],
  ["admin", "Admin24ComplaintIntakeAndReviewQueue", "staff-complaints"],
  ["organizations", "ApplicationStatusTracker", "organization-application"],
  ["organizations", "ComplaintsOverview", "organization-complaints"],
];
for (const [portal, screen, view] of screens) {
  const file = "src/features/" + portal + "/screens/" + screen + ".tsx";
  let source = fs.readFileSync(file, "utf8");
  if (source.includes("ConnectedWorkflows")) continue;
  source = source.replace('"use client";', '"use client";\nimport { ConnectedWorkflows } from "@/features/integration/ConnectedWorkflows";');
  source = source.replace(/(<main\b[^>]*>)/, '$1\n<ConnectedWorkflows view="' + view + '" />');
  fs.writeFileSync(file, source);
}
