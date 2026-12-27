# Relationships

A line points from a referenced parent to its child rows. All named relationships match schema.prisma. Optional parents permit drafts, unknown reported organizations or unassigned reviewers.

## Group 1: User, Session, Account, Verification, TwoFactor, Role, Permission, RolePermission, UserRole

```mermaid
erDiagram
    User ||--o{ Session : user
    User ||--o{ Account : user
    User ||--o| TwoFactor : user
    Role ||--o{ RolePermission : role
    Permission ||--o{ RolePermission : permission
    User ||--o{ UserRole : user
    Role ||--o{ UserRole : role
```

## Group 2: Organization, OrganizationContact, OrganizationMembership, OrganizationInvitation, RegistrationApplication, RegistrationApplicationVersion, ApplicationReview, ApplicationStatusHistory, OrganizationAmendment, Certificate, CertificateStatusHistory, ComplaintCategory, Complaint

```mermaid
erDiagram
    Organization ||--o{ OrganizationContact : organization
    User |o--o{ OrganizationContact : user
    Organization ||--o{ OrganizationMembership : organization
    Role ||--o{ OrganizationMembership : role
    User ||--o{ OrganizationMembership : user
    Organization ||--o{ OrganizationInvitation : organization
    Role ||--o{ OrganizationInvitation : role
    User ||--o{ OrganizationInvitation : invitedBy
    Organization ||--o{ RegistrationApplication : organization
    User ||--o{ RegistrationApplication : submittedBy
    User |o--o{ RegistrationApplication : reviewer
    Certificate |o--o{ RegistrationApplication : renewalOf
    RegistrationApplication ||--o{ RegistrationApplicationVersion : application
    User ||--o{ RegistrationApplicationVersion : submittedBy
    RegistrationApplicationVersion ||--o{ ApplicationReview : version
    User ||--o{ ApplicationReview : reviewer
    RegistrationApplication ||--o{ ApplicationStatusHistory : application
    User ||--o{ ApplicationStatusHistory : actor
    Organization ||--o{ OrganizationAmendment : organization
    User ||--o{ OrganizationAmendment : requestedBy
    User |o--o{ OrganizationAmendment : reviewer
    Organization ||--o{ Certificate : organization
    RegistrationApplication ||--o{ Certificate : application
    User ||--o{ Certificate : issuedBy
    Certificate |o--o| Certificate : supersededBy
    Certificate ||--o{ CertificateStatusHistory : certificate
    User ||--o{ CertificateStatusHistory : actor
    User ||--o{ Complaint : citizen
    Organization |o--o{ Complaint : organization
    ComplaintCategory |o--o{ Complaint : category
    User |o--o{ Complaint : assignedOfficer
```

## Group 3: ComplaintStatusHistory, ComplaintResponse, ComplaintDecision, InvestigationNote, Questionnaire, QuestionnaireVersion, Question

```mermaid
erDiagram
    Complaint ||--o{ ComplaintStatusHistory : complaint
    User ||--o{ ComplaintStatusHistory : actor
    Complaint ||--o{ ComplaintResponse : complaint
    User ||--o{ ComplaintResponse : author
    DpaRequest |o--o{ ComplaintResponse : request
    Complaint ||--o{ ComplaintDecision : complaint
    User ||--o{ ComplaintDecision : decidedBy
    Complaint ||--o{ InvestigationNote : complaint
    User ||--o{ InvestigationNote : author
    Questionnaire ||--o{ QuestionnaireVersion : questionnaire
    User ||--o{ QuestionnaireVersion : createdBy
    QuestionnaireVersion ||--o{ Question : version
```

## Group 4: QuestionOption, ComplianceSubmission, QuestionResponse, ComplianceReview, CorrectiveAction, ComplianceStatusHistory, DataBreachReport, BreachAssessment, BreachStatusHistory, DpaRequest

```mermaid
erDiagram
    Question ||--o{ QuestionOption : question
    Organization ||--o{ ComplianceSubmission : organization
    QuestionnaireVersion ||--o{ ComplianceSubmission : version
    User ||--o{ ComplianceSubmission : submittedBy
    User |o--o{ ComplianceSubmission : reviewer
    ComplianceSubmission |o--o| ComplianceSubmission : previous
    ComplianceSubmission ||--o{ QuestionResponse : submission
    Question ||--o{ QuestionResponse : question
    ComplianceSubmission ||--o{ ComplianceReview : submission
    User ||--o{ ComplianceReview : reviewer
    Organization ||--o{ CorrectiveAction : organization
    ComplianceReview ||--o{ CorrectiveAction : review
    User |o--o{ CorrectiveAction : assignedTo
    User ||--o{ CorrectiveAction : createdBy
    User |o--o{ CorrectiveAction : reviewer
    ComplianceSubmission ||--o{ ComplianceStatusHistory : submission
    User ||--o{ ComplianceStatusHistory : actor
    Organization ||--o{ DataBreachReport : organization
    User ||--o{ DataBreachReport : reportedBy
    User |o--o{ DataBreachReport : assignedReviewer
    DataBreachReport ||--o{ BreachAssessment : breach
    User ||--o{ BreachAssessment : reviewer
    DataBreachReport ||--o{ BreachStatusHistory : breach
    User ||--o{ BreachStatusHistory : actor
    User ||--o{ DpaRequest : createdBy
    User |o--o{ DpaRequest : recipient
    Organization |o--o{ DpaRequest : organization
    RegistrationApplication |o--o{ DpaRequest : application
    Complaint |o--o{ DpaRequest : complaint
    ComplianceSubmission |o--o{ DpaRequest : submission
    DataBreachReport |o--o{ DpaRequest : breach
```

## Group 5: DpaRequestResponse, Invoice, InvoiceItem, Payment, PaymentAttempt, Receipt, PrivacyPolicy

```mermaid
erDiagram
    DpaRequest ||--o{ DpaRequestResponse : request
    User ||--o{ DpaRequestResponse : author
    Organization ||--o{ Invoice : organization
    RegistrationApplication |o--o{ Invoice : application
    Certificate |o--o{ Invoice : certificate
    FeeSchedule |o--o{ Invoice : feeSchedule
    Invoice ||--o{ InvoiceItem : invoice
    Invoice ||--o{ Payment : invoice
    User ||--o{ Payment : paidBy
    Payment ||--o{ PaymentAttempt : payment
    Payment ||--o| Receipt : payment
    Organization ||--o{ PrivacyPolicy : organization
    User |o--o{ PrivacyPolicy : publishedBy
```

## Group 6: NewsArticle, ContactEnquiry, Notification, NotificationRecipient, CommunicationPreference, DeliveryRecord, Document, DocumentAttachment, AuditLog, ReferenceCounter, CorrectiveActionEvent, FeeSchedule, PaymentProviderEvent, PaymentRefund, ContactEnquiryReply, DeliveryAttempt

```mermaid
erDiagram
    User ||--o{ NewsArticle : author
    User |o--o{ ContactEnquiry : submittedBy
    User |o--o{ ContactEnquiry : assignedTo
    Organization |o--o{ Notification : organization
    Notification ||--o{ NotificationRecipient : notification
    User ||--o{ NotificationRecipient : user
    User ||--o{ CommunicationPreference : user
    NotificationRecipient |o--o{ DeliveryRecord : recipient
    ContactEnquiryReply |o--o{ DeliveryRecord : contactReply
    User ||--o{ Document : uploadedBy
    Organization |o--o{ Document : organization
    RegistrationApplication |o--o{ Document : application
    Complaint |o--o{ Document : complaint
    ComplianceSubmission |o--o{ Document : submission
    DataBreachReport |o--o{ Document : breach
    CorrectiveAction |o--o{ Document : correctiveAction
    Document ||--o{ DocumentAttachment : document
    CorrectiveActionEvent |o--o{ DocumentAttachment : correctiveActionEvent
    RegistrationApplicationVersion |o--o{ DocumentAttachment : applicationVersion
    Complaint |o--o{ DocumentAttachment : complaint
    ComplaintResponse |o--o{ DocumentAttachment : complaintResponse
    QuestionResponse |o--o{ DocumentAttachment : questionResponse
    CorrectiveAction |o--o{ DocumentAttachment : correctiveAction
    DataBreachReport |o--o{ DocumentAttachment : breach
    DpaRequestResponse |o--o{ DocumentAttachment : requestResponse
    Certificate |o--o{ DocumentAttachment : certificate
    PrivacyPolicy |o--o{ DocumentAttachment : privacyPolicy
    InvestigationNote |o--o{ DocumentAttachment : investigationNote
    User |o--o{ AuditLog : actor
    Organization |o--o{ AuditLog : organization
    CorrectiveAction ||--o{ CorrectiveActionEvent : action
    User ||--o{ CorrectiveActionEvent : actor
    User ||--o{ FeeSchedule : createdBy
    Payment ||--o{ PaymentProviderEvent : payment
    Payment ||--o{ PaymentRefund : payment
    PaymentProviderEvent ||--o| PaymentRefund : event
    ContactEnquiry ||--o{ ContactEnquiryReply : enquiry
    User ||--o{ ContactEnquiryReply : author
    DeliveryRecord ||--o{ DeliveryAttempt : delivery
```

Certificates reference their approved application and organization; renewal applications reference the previous certificate. Each submitted registration form has its own immutable version. Questions and submissions point to a fixed questionnaire version, preserving historical meaning. A user's organization role is held by membership, separately from global staff roles. Files have explicit links instead of unverifiable polymorphic IDs. Notification/audit entity references are descriptive pointers only and are not authorization links.
