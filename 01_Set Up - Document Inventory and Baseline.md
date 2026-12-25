# DPMS `01_Set Up` Document Inventory and Baseline

**Source examined:** `C:\Users\YASIN ABDI AHMED\OneDrive\Documents\ChatGPT\DPMS_Project_System\01_Set Up.zip`  
**Scope:** Contents of this archive only. The archive itself and all original files were left unchanged. The inventory was prepared from a temporary working copy. Four PDFs could not be text-extracted in this session; their content is explicitly marked unread below.

## Inventory

| File | Type | Purpose and relevance | Inspection |
|---|---|---|---|
| `DPA_B5_DD_DT.docx` | Word document | Course project artefact: certificate-issuance business rule, 15-field data dictionary, eight-case decision table and matching decision tree. Includes entity/certificate attributes, review and payment states, breach severity and the rule that a certificate is issued only when documents are complete, review is approved and fee is paid. | Read. |
| `DPA_JAD_RAD_Project_Presentation.pptx` | PowerPoint presentation | JAD/RAD project assignment and requirements engineering baseline. Covers stakeholders, a proposed JAD agenda, seven high-level agreed requirements, RAD phases, sample login/registration/dashboard prototypes and an illustrative 18-week chart, plus six months of post-deployment support. | Read. |
| `DPA_Project_Notes_QA.pdf` | PDF | By filename, likely project notes/Q&A; the filename alone does not establish its content or role. Potentially relevant to project scope and technology. | **Not readable here.** No content claims made. |
| `DPMS_Professional_Master_Development_Prompt_v2.docx` | Word document | Consolidated implementation brief referencing other supplied sources. Defines four connected sites (Introduction, Admin, Organizations, Citizens), three modules, workflows, role/security expectations, implementation outputs and acceptance criteria. It directs teams to surface conflicts and obtain DPA decisions for legal/financial policy. | Read. |
| `Project Assignment Joint Application Development (JAD) and Rapid Application Dev.pdf` | PDF | By filename, likely a JAD/RAD assignment reference. It may overlap the PowerPoint presentation, but duplicate status/content cannot be verified while unread. | **Not readable here.** No content claims made. |
| `project DPMS guideline.docx` | Word document | Main detailed functional reference. Specifies four sites and navigation, organization registration form (six sections), citizen complaint form, organization and citizen workflows, complaint/case communication, reports, settings and staff administration. | Read. |
| `Proposal Integrated Information System for the Somali Data Protection Authority.pdf` | PDF | By filename, likely project proposal and source for project context, technology, schedule and roles, as referenced by the master prompt. | **Not readable here.** No content claims made. |
| `WBS - DPA - DMS (1).pdf` | PDF | By filename, likely a work breakdown structure; referenced by the master prompt as seven work areas and detailed packages. | **Not readable here.** No content claims made. |

## Requirements baseline from readable documents

- **Platform shape:** four connected user-facing sites with shared services and central records; three named project modules are Registry of Data Controllers and Processors, Compliance and Complaint System, and Personal Information Database.
- **Baseline forms:** preserve the guideline's organization registration and citizen complaint fields. Organization registration covers organization identity, address, contacts, data-protection role/activities, supporting documents and declaration. Complaint covers complainant details, category, incident, impact, evidence, requested action, declaration/consent. The complaint source has a section-numbering gap (Section 1 then Section 3); the master prompt flags normalization for confirmation.
- **Certificate rule:** the readable decision artefact enumerates all eight combinations of document completeness, review approval and fee payment. Issue only for complete + approved + paid; return incomplete applications; reject when review is not approved; hold and invoice approved applications with unpaid fee.
- **Workflow detail:** the master prompt expands basic registration/complaints into assigned review, requests for information, DPA Requests, compliance questionnaires, investigations, certificates, payments, reporting and audit. Several of these are specified at a higher level than the guideline or slides and need product-owner confirmation where the source does not fully define behavior.
- **Delivery approach:** the presentation describes JAD and four RAD phases; its week chart is explicitly proposed/illustrative and says to align with the group's original Gantt chart. It also mentions six months of post-deployment support.
- **Database direction:** the user explicitly sets PostgreSQL, replacing MongoDB. The readable master prompt still repeatedly specifies MongoDB/Mongoose, including in the architecture and database specialist/WBS text. **Use PostgreSQL as the current project direction; record the master prompt's MongoDB statements as superseded pending baseline versioning.** Do not treat the change as an instruction to modify the source file.

## Conflicts, gaps and duplicate assessment

1. **Database conflict (confirmed):** user request says PostgreSQL; master prompt v2 says MongoDB/Mongoose. PostgreSQL takes precedence for current analysis. The source master prompt should be versioned later by the project owner if they want the documentary baseline itself updated; no original was changed.
2. **Site naming inconsistency:** guideline calls the internal portal “DBMS admin site”; master prompt standardizes it as “DPMS Admin Site” and notes the prior wording. Treat DPMS Admin Site as the normalized label, with the terminology discrepancy recorded.
3. **Presentation source-reference mismatch:** master prompt's source list names `DPA_JAD_RAD_Short_Presentation_with_WBS(2).pptx`; the archive contains `DPA_JAD_RAD_Project_Presentation.pptx`. These are not the same filename. The actual archive presentation was read, but whether it is the intended version of the referenced file is unverified.
4. **Guideline source-reference mismatch:** master prompt cites `project DPMS guideline copy.docx`; archive contains `project DPMS guideline.docx`. The archive version was read; “copy” version equivalence is unverified.
5. **Payment values:** data dictionary gives USD as an example and a sample fee amount, while master prompt says not to hard-code fee schedules and asks for DPA confirmation. No authoritative fee schedule is established by the readable source material.
6. **Timeline:** the slide's 18-week plan is proposed and needs alignment with the original Gantt; it is not a confirmed schedule in the readable slide.
7. **Legal/operational policy gaps:** readable prompt explicitly leaves legal deadlines, retention, fee/fine calculations, appeals and enforcement powers for written DPA/legal confirmation. Complaint adjudication is not algorithmically defined.
8. **Duplicates:** no exact duplicate filenames exist in the ZIP. Possible overlapping content between the two JAD/RAD files cannot be confirmed because the PDF is unreadable. No other duplicate claim is made.
9. **Missing referenced documents:** the master prompt references a presentation with a different filename and a guideline with “copy” in its name. Those exact named files are absent from the archive listing. The four named PDFs are present but unread; their absence is not asserted. No files outside this archive were used to fill gaps.

## Access limitations

The following four PDFs were present in the ZIP but not readable in this session: `DPA_Project_Notes_QA.pdf`, `Project Assignment Joint Application Development (JAD) and Rapid Application Dev.pdf`, `Proposal Integrated Information System for the Somali Data Protection Authority.pdf`, and `WBS - DPA - DMS (1).pdf`. Local PDF extraction was unavailable, Word automation could not start, and the browser's local-file URL access was blocked. Their contents, internal duplicates, and any conflicts they might contain remain unassessed. Reprovide these as readable text or enable an approved PDF-reading path to complete the source-by-source analysis.

## Handling

This inventory is a derived working note. It is not a change to the project source baseline. Original ZIP contents were not renamed, moved, deleted or edited. No application code or software project was created.
