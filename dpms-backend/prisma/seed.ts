import "dotenv/config";
import { hashPassword } from "better-auth/crypto";
import { getPrisma, disconnectDatabase } from "../src/lib/prisma";

const url = new URL(process.env.DATABASE_URL ?? "postgresql://unconfigured/none");
if (process.env.NODE_ENV !== "development" || process.env.SEED_DEMO_DATA !== "true" ||
    !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) || url.pathname !== "/dpms_db") {
  throw new Error("Seed requires NODE_ENV=development, SEED_DEMO_DATA=true and local database dpms_db. No changes made.");
}

const uuid = (n: number) => `d0000000-0000-4000-8000-${String(n).padStart(12,"0")}`;
const date = (s: string) => new Date(s + "T00:00:00Z");
const accounts = [
  { id: "dpms-demo-citizen", name: "Demo Citizen", email: "citizen@dpms.example", role: 1 },
  { id: "dpms-demo-organization", name: "Demo Organization Administrator", email: "organization@dpms.example", role: 2 },
  { id: "dpms-demo-officer", name: "Demo DPA Officer", email: "officer@dpms.example", role: 3 },
  { id: "dpms-demo-admin", name: "Demo System Administrator", email: "admin@dpms.example", role: 4 },
];
const citizen = accounts[0].id, owner = accounts[1].id, officer = accounts[2].id, admin = accounts[3].id;
try {
  const prisma = getPrisma();
  const password = await hashPassword("DpmsDemo2026!Local");
  await prisma.$transaction(async tx => {
    const roleIds = new Map<number, string>();
    for (const [i, name] of ["Citizen", "Organization Administrator", "DPA Officer", "System Administrator"].entries()) {
      const id = uuid(i+1);
      const role = await tx.role.upsert({ where:{name}, update:{}, create:{id,name,scope:i===1?"ORGANIZATION":"GLOBAL",description:"Fictional development role"} });
      if(role.scope!==(i===1?"ORGANIZATION":"GLOBAL"))throw new Error("Existing role scope conflicts with seed policy");
      roleIds.set(i+1,role.id);
    }
    for (const [i, code] of ["complaints.submit", "organizations.manage", "registrations.review", "complaints.review", "certificates.issue", "users.manage"].entries()) {
      const id=uuid(10+i);
      const permission=await tx.permission.upsert({where:{code},update:{},create:{id,code,description:code.replaceAll("."," ")}});
      const roleId=roleIds.get(i===0?1:i===1?2:i===5?4:3)!;
      await tx.rolePermission.upsert({where:{roleId_permissionId:{roleId,permissionId:permission.id}},update:{},create:{id:uuid(20+i),roleId,permissionId:permission.id}});
    }
    for (const a of accounts) {
      const existing = await tx.user.findUnique({where:{email:a.email}});
      if (existing && existing.id !== a.id) throw new Error(`Seed email ${a.email} belongs to another account. Existing account left unchanged.`);
      await tx.user.upsert({where:{id:a.id},update:{},create:{id:a.id,name:a.name,email:a.email,emailVerified:true,status:"ACTIVE"}});
      await tx.account.upsert({where:{providerId_accountId:{providerId:"credential",accountId:a.id}},update:{},create:{id:a.id+"-credential",userId:a.id,accountId:a.id,providerId:"credential",password}});
      if(a.role!==2) await tx.userRole.upsert({where:{userId_roleId:{userId:a.id,roleId:roleIds.get(a.role)!}},update:{},create:{id:uuid(30+a.role),userId:a.id,roleId:roleIds.get(a.role)!}});
    }
    const organizationId=uuid(100), applicationId=uuid(110), certificateId=uuid(120), complaintId=uuid(140), submissionId=uuid(160), breachId=uuid(180), invoiceId=uuid(190), paymentId=uuid(192);
    await tx.organization.upsert({where:{id:organizationId},update:{},create:{id:organizationId,slug:"dpms-demo-finance",name:"DPMS Demo Finance Ltd",tradingName:"Demo Finance Somalia",type:"Bank/Financial institution",sector:"Financial Services",registrationNumber:"DEMO-REG-SO-2026-001",licenseNumber:"DEMO-LIC-001",status:"REGISTERED",country:"Somalia",region:"Banadir",district:"Hodan",city:"Mogadishu",streetAddress:"Fictional Example Road",publicLocation:"Mogadishu, Somalia",email:"contact@demo.dpms.example",dataProtectionRole:"CONTROLLER",mainActivities:"Fictional payment services",handlesPersonalInformation:true,personalInformationHandling:"Fictional customer records"}});
    await tx.organizationMembership.upsert({where:{id:uuid(101)},update:{},create:{id:uuid(101),organizationId,userId:owner,roleId:roleIds.get(2)!,status:"ACTIVE"}});
    await tx.organizationContact.upsert({where:{id:uuid(102)},update:{},create:{id:uuid(102),organizationId,userId:owner,kind:"REPRESENTATIVE",name:"Demo Organization Administrator",email:"organization@dpms.example",position:"Compliance lead"}});
    await tx.registrationApplication.upsert({where:{id:applicationId},update:{},create:{id:applicationId,organizationId,reference:"DEMO-REG-2026-0001",status:"ISSUED",documentsComplete:true,submittedById:owner,reviewerId:officer,submittedAt:date("2026-01-02"),reviewedAt:date("2026-01-04"),approvedAt:date("2026-01-04")}});
    await tx.registrationApplicationVersion.upsert({where:{id:uuid(111)},update:{},create:{id:uuid(111),applicationId,version:1,submittedById:owner,organizationName:"DPMS Demo Finance Ltd",registrationNumber:"DEMO-REG-SO-2026-001",country:"Somalia",city:"Mogadishu",accuracyDeclaration:true,reviewAcknowledged:true,furtherInformationAcknowledged:true,declarantName:"Demo Organization Administrator",signature:"Demo Organization Administrator",declarationDate:date("2026-01-02"),submittedAt:date("2026-01-02")}});
    await tx.applicationReview.upsert({where:{id:uuid(112)},update:{},create:{id:uuid(112),versionId:uuid(111),reviewerId:officer,decision:"APPROVED",notes:"Fictional complete documents approved",reviewedAt:date("2026-01-04")}});
    await tx.applicationStatusHistory.upsert({where:{id:uuid(113)},update:{},create:{id:uuid(113),applicationId,actorId:officer,fromStatus:"APPROVED",toStatus:"ISSUED",reason:"Demo fee settled; certificate issued"}});
    await tx.certificate.upsert({where:{id:certificateId},update:{},create:{id:certificateId,organizationId,applicationId,issuedById:officer,certificateNumber:"DEMO-DPA-CERT-2026-0001",verificationReference:"DEMO-VER-2026-0001",organizationName:"DPMS Demo Finance Ltd",organizationRegistrationNumber:"DEMO-REG-SO-2026-001",status:"ACTIVE",issuedAt:date("2026-01-05"),expiresAt:date("2027-01-05")}});
    await tx.certificateStatusHistory.upsert({where:{id:uuid(121)},update:{},create:{id:uuid(121),certificateId,actorId:officer,toStatus:"ACTIVE",reason:"Fictional initial issuance",effectiveAt:date("2026-01-05")}});
    await tx.complaintCategory.upsert({where:{id:uuid(130)},update:{},create:{id:uuid(130),code:"UNAUTHORIZED_SHARING",name:"Shared without authorization"}});
    await tx.complaint.upsert({where:{id:complaintId},update:{},create:{id:complaintId,reference:"DEMO-CMP-2026-0001",citizenId:citizen,organizationId,categoryId:uuid(130),assignedOfficerId:officer,status:"AWAITING_INFORMATION",complainantName:"Demo Citizen",complainantEmail:"citizen@dpms.example",incidentDate:date("2026-12-02"),awarenessDate:date("2026-12-05"),channels:["Mobile application"],personalDataCategories:["Phone number"],impactTypes:["Unwanted calls/messages"],requestedActions:["Investigate the incident"],incidentDescription:"Fictional sharing of contact information",accuracyDeclaration:true,consentToProcess:true,submittedAt:date("2026-12-08")}});
    await tx.complaintStatusHistory.upsert({where:{id:uuid(141)},update:{},create:{id:uuid(141),complaintId,actorId:officer,fromStatus:"UNDER_REVIEW",toStatus:"AWAITING_INFORMATION",reason:"Please provide the relevant message date"}});
    await tx.dpaRequest.upsert({where:{id:uuid(142)},update:{},create:{id:uuid(142),reference:"DEMO-REQ-2026-0001",complaintId,recipientId:citizen,createdById:officer,subject:"Complaint supporting details",body:"Please confirm the date of the fictional message.",status:"RESPONDED",dueAt:date("2027-01-15"),sentAt:date("2026-12-09")}});
    await tx.complaintResponse.upsert({where:{id:uuid(143)},update:{},create:{id:uuid(143),complaintId,requestId:uuid(142),authorId:citizen,body:"The fictional message arrived on 2 December."}});
    await tx.questionnaire.upsert({where:{id:uuid(150)},update:{},create:{id:uuid(150),code:"DEMO-Q4-2026",title:"Demo quarterly compliance"}});
    const seedVersion = await tx.questionnaireVersion.findUnique({where:{id:uuid(151)}}) ?? await tx.questionnaireVersion.create({data:{id:uuid(151),questionnaireId:uuid(150),version:2,title:"Demo quarterly compliance",createdById:officer}});
    if (!await tx.question.findUnique({where:{id:uuid(152)}})) {
      if(seedVersion.status!=="DRAFT")throw new Error("Demo published definition is incomplete; refusing to alter it");
      await tx.question.create({data:{id:uuid(152),versionId:uuid(151),code:"Q1",position:1,text:"Does your organization have a designated privacy lead?",type:"YES_NO"}});
    }
    if(seedVersion.status==="DRAFT")await tx.questionnaireVersion.update({where:{id:seedVersion.id},data:{status:"PUBLISHED",publishedAt:date("2026-10-01"),revision:{increment:1}}});
    let seedSubmission = await tx.complianceSubmission.findUnique({where:{id:submissionId}}) ?? await tx.complianceSubmission.create({data:{id:submissionId,organizationId,versionId:uuid(151),reference:"DEMO-COM-2026-0001",period:"2026-Q4",attempt:1,submittedById:owner,dueAt:date("2026-12-30"),draft:{answers:[{questionId:uuid(152),booleanValue:true,documentIds:[]}]}}});
    if(seedSubmission.status==="DRAFT"){
      if(!await tx.questionResponse.findUnique({where:{id:uuid(161)}}))await tx.questionResponse.create({data:{id:uuid(161),submissionId,questionId:uuid(152),versionId:uuid(151),booleanValue:true,selectedValues:[]}});
      seedSubmission=await tx.complianceSubmission.update({where:{id:submissionId},data:{status:"SUBMITTED",submittedAt:date("2026-12-10"),revision:{increment:1}}});
    }
    if(seedSubmission.status==="SUBMITTED")seedSubmission=await tx.complianceSubmission.update({where:{id:submissionId},data:{status:"UNDER_REVIEW",reviewerId:officer,revision:{increment:1}}});
    await tx.complianceReview.upsert({where:{id:uuid(162)},update:{},create:{id:uuid(162),submissionId,reviewerId:officer,version:1,decision:"CHANGES_REQUIRED",findings:"Please attach fictional policy evidence",reviewedAt:date("2026-12-12")}});
    if(seedSubmission.status==="UNDER_REVIEW")await tx.complianceSubmission.update({where:{id:submissionId},data:{status:"CHANGES_REQUIRED",revision:{increment:1}}});
    if(!await tx.correctiveAction.findUnique({where:{id:uuid(163)}})){
      await tx.correctiveAction.create({data:{id:uuid(163),reference:"DEMO-ACT-2026-0001",organizationId,reviewId:uuid(162),createdById:officer,reviewerId:officer,assignedToId:owner,title:"Publish policy",description:"Attach the approved fictional privacy policy",dueAt:date("2027-01-15")}});
      await tx.correctiveActionEvent.create({data:{actionId:uuid(163),actorId:officer,toStatus:"OPEN",reason:"Fictional corrective instruction created"}});
    }
    await tx.complianceStatusHistory.upsert({where:{id:uuid(164)},update:{},create:{id:uuid(164),submissionId,actorId:officer,fromStatus:"UNDER_REVIEW",toStatus:"CHANGES_REQUIRED",reason:"Policy evidence requested"}});
    await tx.dataBreachReport.upsert({where:{id:breachId},update:{},create:{id:breachId,reference:"DEMO-BR-2026-0001",organizationId,reportedById:owner,assignedReviewerId:officer,status:"UNDER_ASSESSMENT",discoveredAt:new Date("2026-12-15T09:30:00Z"),affectedIndividuals:45,summary:"Fictional unauthorized workstation access",rootCause:"Fictional credential exposure",dataCategories:["Contact information"],mitigationActions:"Endpoint isolated and credentials rotated",submittedAt:date("2026-12-15")}});
    await tx.breachAssessment.upsert({where:{id:uuid(181)},update:{},create:{id:uuid(181),breachId,reviewerId:officer,severity:"Medium",findings:"Fictional assessment; no actual incident",assessedAt:date("2026-12-16")}});
    await tx.breachStatusHistory.upsert({where:{id:uuid(182)},update:{},create:{id:uuid(182),breachId,actorId:officer,fromStatus:"SUBMITTED",toStatus:"UNDER_ASSESSMENT",reason:"Assigned for demo assessment"}});
    await tx.invoice.upsert({where:{id:invoiceId},update:{},create:{id:invoiceId,organizationId,applicationId,reference:"DEMO-INV-2026-0001",currency:"USD",subtotal:"250.00",tax:"0.00",total:"250.00",status:"PAID",issuedAt:date("2026-01-04"),dueAt:date("2026-01-05")}});
    await tx.invoiceItem.upsert({where:{id:uuid(191)},update:{},create:{id:uuid(191),invoiceId,description:"Fictional registration fee; not a DPA tariff",quantity:1,unitPrice:"250.00",amount:"250.00"}});
    await tx.payment.upsert({where:{id:paymentId},update:{},create:{id:paymentId,invoiceId,paidById:owner,reference:"DEMO-PAY-2026-0001",currency:"USD",amount:"250.00",method:"DEMO",status:"SUCCEEDED",paidAt:date("2026-01-05")}});
    await tx.paymentAttempt.upsert({where:{id:uuid(193)},update:{},create:{id:uuid(193),paymentId,idempotencyKey:"dpms-demo-payment-1",provider:"demo",providerReference:"DEMO-SETTLED-001",status:"SUCCEEDED",attemptedAt:date("2026-01-05")}});
    await tx.receipt.upsert({where:{id:uuid(194)},update:{},create:{id:uuid(194),paymentId,receiptNumber:"DEMO-RCPT-2026-0001",issuedAt:date("2026-01-05")}});
    await tx.privacyPolicy.upsert({where:{id:uuid(200)},update:{},create:{id:uuid(200),organizationId,publishedById:owner,title:"Demo customer privacy policy",version:"v1.0",body:"Fictional policy for development only.",status:"PUBLISHED",publishedAt:date("2026-12-01")}});
    await tx.newsArticle.upsert({where:{id:uuid(201)},update:{},create:{id:uuid(201),slug:"dpms-demo-registration-guidance",authorId:admin,title:"Preparing your organization for DPMS registration",category:"Guidance",excerpt:"Fictional registration preparation guidance.",body:"This demo article illustrates the public Introduction Portal. It is not an official announcement.",status:"PUBLISHED",publishedAt:date("2026-06-18")}});
    await tx.notification.upsert({where:{id:uuid(210)},update:{},create:{id:uuid(210),type:"COMPLAINT",title:"Additional information requested",body:"Please review your complaint timeline.",entityType:"Complaint",entityId:complaintId}});
    await tx.notificationRecipient.upsert({where:{id:uuid(211)},update:{},create:{id:uuid(211),notificationId:uuid(210),userId:citizen}});
    await tx.communicationPreference.upsert({where:{id:uuid(212)},update:{},create:{id:uuid(212),userId:citizen,type:"COMPLAINT",channel:"EMAIL",enabled:true}});
    await tx.contactEnquiry.upsert({where:{id:uuid(220)},update:{},create:{id:uuid(220),reference:"DEMO-CON-2026-0001",name:"Demo Visitor",email:"visitor@dpms.example",subject:"Demo portal help",message:"Where can I find the fictional registration guidance?"}});
    await tx.auditLog.upsert({where:{id:uuid(230)},update:{},create:{id:uuid(230),actorId:officer,organizationId,action:"certificate.issued",entityType:"Certificate",entityId:certificateId,changes:{certificateNumber:"DEMO-DPA-CERT-2026-0001"}}});
  }, { timeout: 60_000 });
  console.info("Fictional DPMS development seed completed. Existing seed rows and credentials were preserved.");
} finally {
  await disconnectDatabase();
}
