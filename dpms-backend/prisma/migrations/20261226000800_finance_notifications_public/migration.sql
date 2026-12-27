BEGIN;
-- AlterTable
ALTER TABLE "Invoice" ADD COLUMN     "feeScheduleId" UUID,
ADD COLUMN     "revision" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "checkoutUrl" TEXT,
ADD COLUMN     "revision" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "PrivacyPolicy" ADD COLUMN     "revision" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "NewsArticle" ADD COLUMN     "revision" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "ContactEnquiry" ADD COLUMN     "revision" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "Notification" ADD COLUMN     "externalAllowed" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "organizationId" UUID;

-- AlterTable
ALTER TABLE "DeliveryRecord" ADD COLUMN     "contactReplyId" UUID,
ADD COLUMN     "leaseToken" TEXT,
ADD COLUMN     "leaseUntil" TIMESTAMPTZ(3),
ADD COLUMN     "nextAttemptAt" TIMESTAMPTZ(3),
ALTER COLUMN "recipientId" DROP NOT NULL;

-- CreateTable
CREATE TABLE "FeeSchedule" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "kind" "ApplicationKind" NOT NULL,
    "currency" CHAR(3) NOT NULL,
    "description" TEXT NOT NULL,
    "amount" DECIMAL(18,2) NOT NULL,
    "tax" DECIMAL(18,2) NOT NULL,
    "approvalReference" TEXT NOT NULL,
    "status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT',
    "revision" INTEGER NOT NULL DEFAULT 0,
    "publishedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "createdById" TEXT NOT NULL,

    CONSTRAINT "FeeSchedule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PaymentProviderEvent" (
    "id" UUID NOT NULL,
    "provider" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "eventType" TEXT NOT NULL,
    "providerReference" TEXT NOT NULL,
    "refundReference" TEXT,
    "amount" DECIMAL(18,2) NOT NULL,
    "currency" CHAR(3) NOT NULL,
    "status" "PaymentStatus" NOT NULL,
    "occurredAt" TIMESTAMPTZ(3) NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "paymentId" UUID NOT NULL,

    CONSTRAINT "PaymentProviderEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PaymentRefund" (
    "id" UUID NOT NULL,
    "provider" TEXT NOT NULL,
    "providerReference" TEXT NOT NULL,
    "amount" DECIMAL(18,2) NOT NULL,
    "occurredAt" TIMESTAMPTZ(3) NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "paymentId" UUID NOT NULL,
    "eventId" UUID NOT NULL,

    CONSTRAINT "PaymentRefund_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContactEnquiryReply" (
    "id" UUID NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "enquiryId" UUID NOT NULL,
    "authorId" TEXT NOT NULL,

    CONSTRAINT "ContactEnquiryReply_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DeliveryAttempt" (
    "id" UUID NOT NULL,
    "attempt" INTEGER NOT NULL,
    "status" "DeliveryStatus" NOT NULL DEFAULT 'QUEUED',
    "providerReference" TEXT,
    "failureCode" TEXT,
    "finishedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deliveryId" UUID NOT NULL,

    CONSTRAINT "DeliveryAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "FeeSchedule_kind_status_idx" ON "FeeSchedule"("kind", "status");

-- CreateIndex
CREATE INDEX "FeeSchedule_createdById_idx" ON "FeeSchedule"("createdById");

-- CreateIndex
CREATE UNIQUE INDEX "FeeSchedule_code_version_key" ON "FeeSchedule"("code", "version");

-- CreateIndex
CREATE INDEX "PaymentProviderEvent_paymentId_createdAt_idx" ON "PaymentProviderEvent"("paymentId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "PaymentProviderEvent_provider_eventId_key" ON "PaymentProviderEvent"("provider", "eventId");

-- CreateIndex
CREATE UNIQUE INDEX "PaymentRefund_eventId_key" ON "PaymentRefund"("eventId");

-- CreateIndex
CREATE INDEX "PaymentRefund_paymentId_idx" ON "PaymentRefund"("paymentId");

-- CreateIndex
CREATE UNIQUE INDEX "PaymentRefund_provider_providerReference_key" ON "PaymentRefund"("provider", "providerReference");

-- CreateIndex
CREATE INDEX "ContactEnquiryReply_enquiryId_createdAt_idx" ON "ContactEnquiryReply"("enquiryId", "createdAt");

-- CreateIndex
CREATE INDEX "ContactEnquiryReply_authorId_idx" ON "ContactEnquiryReply"("authorId");

-- CreateIndex
CREATE UNIQUE INDEX "DeliveryAttempt_deliveryId_attempt_key" ON "DeliveryAttempt"("deliveryId", "attempt");

-- CreateIndex
CREATE INDEX "Invoice_feeScheduleId_idx" ON "Invoice"("feeScheduleId");

-- CreateIndex
CREATE INDEX "Notification_organizationId_idx" ON "Notification"("organizationId");

-- CreateIndex
CREATE INDEX "DeliveryRecord_status_nextAttemptAt_idx" ON "DeliveryRecord"("status", "nextAttemptAt");

-- CreateIndex
CREATE UNIQUE INDEX "DeliveryRecord_recipientId_channel_key" ON "DeliveryRecord"("recipientId", "channel");

-- CreateIndex
CREATE UNIQUE INDEX "DeliveryRecord_contactReplyId_channel_key" ON "DeliveryRecord"("contactReplyId", "channel");

-- AddForeignKey
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_feeScheduleId_fkey" FOREIGN KEY ("feeScheduleId") REFERENCES "FeeSchedule"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeliveryRecord" ADD CONSTRAINT "DeliveryRecord_contactReplyId_fkey" FOREIGN KEY ("contactReplyId") REFERENCES "ContactEnquiryReply"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeeSchedule" ADD CONSTRAINT "FeeSchedule_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentProviderEvent" ADD CONSTRAINT "PaymentProviderEvent_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "Payment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentRefund" ADD CONSTRAINT "PaymentRefund_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "Payment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentRefund" ADD CONSTRAINT "PaymentRefund_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "PaymentProviderEvent"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContactEnquiryReply" ADD CONSTRAINT "ContactEnquiryReply_enquiryId_fkey" FOREIGN KEY ("enquiryId") REFERENCES "ContactEnquiry"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContactEnquiryReply" ADD CONSTRAINT "ContactEnquiryReply_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeliveryAttempt" ADD CONSTRAINT "DeliveryAttempt_deliveryId_fkey" FOREIGN KEY ("deliveryId") REFERENCES "DeliveryRecord"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Additional workflow integrity not expressible in the Prisma schema.
ALTER TABLE "FeeSchedule" ADD CONSTRAINT "FeeSchedule_amounts_check" CHECK (version>=1 AND revision>=0 AND amount>0 AND tax>=0 AND currency ~ '^[A-Z]{3}$');
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_revision_check" CHECK(revision>=0);
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_revision_check" CHECK(revision>=0);
ALTER TABLE "PrivacyPolicy" ADD CONSTRAINT "PrivacyPolicy_revision_check" CHECK(revision>=0);
ALTER TABLE "NewsArticle" ADD CONSTRAINT "NewsArticle_revision_check" CHECK(revision>=0);
ALTER TABLE "ContactEnquiry" ADD CONSTRAINT "ContactEnquiry_revision_check" CHECK(revision>=0);
ALTER TABLE "PaymentProviderEvent" ADD CONSTRAINT "PaymentProviderEvent_values_check" CHECK(amount>0 AND currency ~ '^[A-Z]{3}$' AND "eventType" IN ('PAYMENT','REFUND') AND ("eventType"<>'REFUND' OR status='REFUNDED'));
ALTER TABLE "PaymentRefund" ADD CONSTRAINT "PaymentRefund_positive_check" CHECK(amount>0);
ALTER TABLE "DeliveryRecord" ADD CONSTRAINT "DeliveryRecord_target_check" CHECK(num_nonnulls("recipientId","contactReplyId")=1 AND channel IN ('EMAIL','SMS'));
ALTER TABLE "DeliveryRecord" ADD CONSTRAINT "DeliveryRecord_state_check" CHECK(attempt>=0 AND attempt<=5 AND ("leaseToken" IS NULL)=("leaseUntil" IS NULL));
ALTER TABLE "DeliveryAttempt" ADD CONSTRAINT "DeliveryAttempt_attempt_check" CHECK(attempt BETWEEN 1 AND 5);
CREATE UNIQUE INDEX "Invoice_one_open_application" ON "Invoice"("applicationId") WHERE "applicationId" IS NOT NULL AND status<>'VOID';
CREATE UNIQUE INDEX "Payment_one_active_invoice" ON "Payment"("invoiceId") WHERE status IN ('PENDING','PROCESSING');

CREATE FUNCTION dpms_fee_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Fee schedules must be retained'; END IF;
 IF NEW.revision<>OLD.revision+1 OR (to_jsonb(NEW)-ARRAY['status','revision','updatedAt','publishedAt']) IS DISTINCT FROM (to_jsonb(OLD)-ARRAY['status','revision','updatedAt','publishedAt']) THEN RAISE EXCEPTION 'Fee values are immutable; create a new version'; END IF;
 IF NOT ((OLD.status='DRAFT' AND NEW.status='PUBLISHED') OR (OLD.status='PUBLISHED' AND NEW.status='ARCHIVED' AND NEW."publishedAt" IS NOT DISTINCT FROM OLD."publishedAt")) THEN RAISE EXCEPTION 'Invalid fee publication transition'; END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER fee_guard BEFORE UPDATE OR DELETE ON "FeeSchedule" FOR EACH ROW EXECUTE FUNCTION dpms_fee_guard();

CREATE FUNCTION dpms_invoice_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Invoices must be retained'; END IF;
 IF NEW.revision<>OLD.revision+1 THEN RAISE EXCEPTION 'Invoice revision must advance'; END IF;
 IF OLD.status='VOID' THEN RAISE EXCEPTION 'Void invoice is terminal'; END IF;
 IF ROW(NEW.id,NEW.reference,NEW."organizationId",NEW."applicationId",NEW."feeScheduleId",NEW."certificateId") IS DISTINCT FROM ROW(OLD.id,OLD.reference,OLD."organizationId",OLD."applicationId",OLD."feeScheduleId",OLD."certificateId") THEN RAISE EXCEPTION 'Invoice identity is immutable'; END IF;
 IF OLD.status<>'DRAFT' AND (to_jsonb(NEW)-ARRAY['status','revision','updatedAt']) IS DISTINCT FROM (to_jsonb(OLD)-ARRAY['status','revision','updatedAt']) THEN RAISE EXCEPTION 'Issued invoice terms are immutable'; END IF;
 IF OLD.status='DRAFT' AND NEW.status NOT IN ('DRAFT','ISSUED','VOID') THEN RAISE EXCEPTION 'Invalid invoice transition'; END IF;
 IF OLD.status<>'DRAFT' AND NEW.status='DRAFT' THEN RAISE EXCEPTION 'Issued invoice cannot return to draft'; END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER invoice_guard BEFORE UPDATE OR DELETE ON "Invoice" FOR EACH ROW EXECUTE FUNCTION dpms_invoice_guard();

CREATE FUNCTION dpms_invoice_item_guard() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE state "InvoiceStatus";
BEGIN
 SELECT status INTO state FROM "Invoice" WHERE id=OLD."invoiceId";
 IF state<>'DRAFT' THEN RAISE EXCEPTION 'Issued invoice lines are immutable'; END IF;
 IF TG_OP='UPDATE' AND NEW."invoiceId" IS DISTINCT FROM OLD."invoiceId" THEN RAISE EXCEPTION 'Invoice line context is immutable'; END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF; RETURN NEW;
END; $$;
CREATE TRIGGER invoice_item_guard BEFORE UPDATE OR DELETE ON "InvoiceItem" FOR EACH ROW EXECUTE FUNCTION dpms_invoice_item_guard();

CREATE FUNCTION dpms_payment_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Payments must be retained'; END IF;
 IF NEW.revision<>OLD.revision+1 OR (to_jsonb(NEW)-ARRAY['status','revision','updatedAt','paidAt','checkoutUrl']) IS DISTINCT FROM (to_jsonb(OLD)-ARRAY['status','revision','updatedAt','paidAt','checkoutUrl']) THEN RAISE EXCEPTION 'Payment terms are immutable'; END IF;
 IF OLD.status='REFUNDED' AND NEW.status<>'REFUNDED' THEN RAISE EXCEPTION 'Refunded payment is terminal'; END IF;
 IF OLD.status='SUCCEEDED' AND NEW.status NOT IN ('SUCCEEDED','REFUNDED') THEN RAISE EXCEPTION 'Settled payment cannot be downgraded'; END IF;
 IF OLD."paidAt" IS NOT NULL AND NEW."paidAt" IS DISTINCT FROM OLD."paidAt" THEN RAISE EXCEPTION 'Settlement time must be retained'; END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER payment_guard BEFORE UPDATE OR DELETE ON "Payment" FOR EACH ROW EXECUTE FUNCTION dpms_payment_guard();

CREATE FUNCTION dpms_payment_attempt_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Provider attempts must be retained'; END IF;
 IF (to_jsonb(NEW)-ARRAY['status','failureCode','updatedAt','providerReference']) IS DISTINCT FROM (to_jsonb(OLD)-ARRAY['status','failureCode','updatedAt','providerReference']) OR (OLD."providerReference" IS NOT NULL AND NEW."providerReference" IS DISTINCT FROM OLD."providerReference") THEN RAISE EXCEPTION 'Provider attempt identity is immutable'; END IF;
 IF OLD.status='REFUNDED' AND NEW.status<>'REFUNDED' OR OLD.status='SUCCEEDED' AND NEW.status NOT IN ('SUCCEEDED','REFUNDED') THEN RAISE EXCEPTION 'Provider settlement cannot be downgraded'; END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER payment_attempt_guard BEFORE UPDATE OR DELETE ON "PaymentAttempt" FOR EACH ROW EXECUTE FUNCTION dpms_payment_attempt_guard();
CREATE TRIGGER preserve_history BEFORE UPDATE OR DELETE ON "Receipt" FOR EACH ROW EXECUTE FUNCTION dpms_preserve_history();
CREATE TRIGGER preserve_history BEFORE UPDATE OR DELETE ON "PaymentProviderEvent" FOR EACH ROW EXECUTE FUNCTION dpms_preserve_history();
CREATE TRIGGER preserve_history BEFORE UPDATE OR DELETE ON "PaymentRefund" FOR EACH ROW EXECUTE FUNCTION dpms_preserve_history();
CREATE TRIGGER preserve_history BEFORE UPDATE OR DELETE ON "ContactEnquiryReply" FOR EACH ROW EXECUTE FUNCTION dpms_preserve_history();
CREATE TRIGGER preserve_history BEFORE UPDATE OR DELETE ON "Notification" FOR EACH ROW EXECUTE FUNCTION dpms_preserve_history();

CREATE FUNCTION dpms_content_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Publication history must be retained'; END IF;
 IF NEW.revision<>OLD.revision+1 THEN RAISE EXCEPTION 'Publication revision must advance'; END IF;
 IF OLD.status<>'DRAFT' AND (OLD.status<>'PUBLISHED' OR NEW.status<>'ARCHIVED' OR (to_jsonb(NEW)-ARRAY['status','revision','updatedAt']) IS DISTINCT FROM (to_jsonb(OLD)-ARRAY['status','revision','updatedAt'])) THEN RAISE EXCEPTION 'Published content is immutable'; END IF;
 IF OLD.status='DRAFT' AND NEW.status NOT IN ('DRAFT','PUBLISHED') THEN RAISE EXCEPTION 'Invalid publication transition'; END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER news_guard BEFORE UPDATE OR DELETE ON "NewsArticle" FOR EACH ROW EXECUTE FUNCTION dpms_content_guard();
CREATE TRIGGER policy_guard BEFORE UPDATE OR DELETE ON "PrivacyPolicy" FOR EACH ROW EXECUTE FUNCTION dpms_content_guard();

CREATE FUNCTION dpms_contact_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Enquiries must be retained'; END IF;
 IF OLD.status='CLOSED' OR NEW.revision<>OLD.revision+1 OR (to_jsonb(NEW)-ARRAY['status','revision','updatedAt','assignedToId','response','respondedAt']) IS DISTINCT FROM (to_jsonb(OLD)-ARRAY['status','revision','updatedAt','assignedToId','response','respondedAt']) THEN RAISE EXCEPTION 'Enquiry input is immutable'; END IF;
 IF NEW.status IS DISTINCT FROM OLD.status AND NOT ((OLD.status='NEW' AND NEW.status='ASSIGNED') OR (OLD.status='ASSIGNED' AND NEW.status='RESPONDED') OR (OLD.status='RESPONDED' AND NEW.status='CLOSED')) THEN RAISE EXCEPTION 'Invalid enquiry transition'; END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER contact_guard BEFORE UPDATE OR DELETE ON "ContactEnquiry" FOR EACH ROW EXECUTE FUNCTION dpms_contact_guard();

CREATE FUNCTION dpms_recipient_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Notification recipients must be retained'; END IF;
 IF (to_jsonb(NEW)-ARRAY['readAt','updatedAt']) IS DISTINCT FROM (to_jsonb(OLD)-ARRAY['readAt','updatedAt']) OR (OLD."readAt" IS NOT NULL AND NEW."readAt" IS DISTINCT FROM OLD."readAt") THEN RAISE EXCEPTION 'Recipient identity/read proof is immutable'; END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER recipient_guard BEFORE UPDATE OR DELETE ON "NotificationRecipient" FOR EACH ROW EXECUTE FUNCTION dpms_recipient_guard();

CREATE FUNCTION dpms_delivery_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Delivery records must be retained'; END IF;
 IF ROW(NEW.id,NEW.channel,NEW.destination,NEW."recipientId",NEW."contactReplyId",NEW."createdAt") IS DISTINCT FROM ROW(OLD.id,OLD.channel,OLD.destination,OLD."recipientId",OLD."contactReplyId",OLD."createdAt") THEN RAISE EXCEPTION 'Delivery target is immutable'; END IF;
 IF NEW.attempt<OLD.attempt OR NEW.attempt>OLD.attempt+1 THEN RAISE EXCEPTION 'Invalid delivery attempt count'; END IF;
 IF OLD.status IN ('SENT','DELIVERED') THEN RAISE EXCEPTION 'Completed delivery is immutable'; END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER delivery_guard BEFORE UPDATE OR DELETE ON "DeliveryRecord" FOR EACH ROW EXECUTE FUNCTION dpms_delivery_guard();

CREATE FUNCTION dpms_delivery_attempt_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Delivery attempts must be retained'; END IF;
 IF OLD.status<>'QUEUED' OR NEW.status NOT IN ('SENT','FAILED') OR NEW."finishedAt" IS NULL OR (to_jsonb(NEW)-ARRAY['status','providerReference','failureCode','finishedAt']) IS DISTINCT FROM (to_jsonb(OLD)-ARRAY['status','providerReference','failureCode','finishedAt']) THEN RAISE EXCEPTION 'Completed delivery attempts are immutable'; END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER delivery_attempt_guard BEFORE UPDATE OR DELETE ON "DeliveryAttempt" FOR EACH ROW EXECUTE FUNCTION dpms_delivery_attempt_guard();
CREATE FUNCTION dpms_refund_guard() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE e "PaymentProviderEvent"%ROWTYPE; paid numeric; refunded numeric;
BEGIN
 SELECT * INTO e FROM "PaymentProviderEvent" WHERE id=NEW."eventId";
 SELECT amount INTO paid FROM "Payment" WHERE id=NEW."paymentId" FOR UPDATE;
 SELECT coalesce(sum(amount),0) INTO refunded FROM "PaymentRefund" WHERE "paymentId"=NEW."paymentId";
 IF e."paymentId" IS DISTINCT FROM NEW."paymentId" OR e.provider IS DISTINCT FROM NEW.provider OR e."refundReference" IS DISTINCT FROM NEW."providerReference" OR e."eventType"<>'REFUND' OR e.status<>'REFUNDED' OR e.amount IS DISTINCT FROM NEW.amount OR refunded+NEW.amount>paid THEN RAISE EXCEPTION 'Refund requires matching verified evidence and remaining balance'; END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER refund_guard BEFORE INSERT ON "PaymentRefund" FOR EACH ROW EXECUTE FUNCTION dpms_refund_guard();
COMMIT;

