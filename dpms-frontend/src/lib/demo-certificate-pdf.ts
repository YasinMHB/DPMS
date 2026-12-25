import type { DemoCertificate } from "@/data/mockDatabase";

// A small, unsigned PDF for the frontend demonstration only.
export function createDemoCertificatePdf(certificate: DemoCertificate): string {
  const escape = (value: string) => value.replace(/[^\x20-\x7e]/g, "?").replace(/[\\()]/g, "\\$&");
  const lines = [
    "DEMO - NOT AN OFFICIAL CERTIFICATE",
    "Somali Data Protection Authority",
    certificate.organizationName,
    "Certificate: " + certificate.certificateNumber,
    "Status: " + certificate.status,
    "Issued: " + certificate.issuedAt,
    "Expires: " + certificate.expiresAt,
    "Verification: " + certificate.verificationReference,
  ];
  const stream = "BT /F1 14 Tf 50 780 Td 22 TL " + lines.map((line, index) =>
    (index ? "T* " : "") + "(" + escape(line) + ") Tj").join("\n") + "\nET";
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Length " + stream.length + " >>\nstream\n" + stream + "\nendstream",
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += (index + 1) + " 0 obj\n" + object + "\nendobj\n";
  });
  const xref = pdf.length;
  pdf += "xref\n0 " + offsets.length + "\n0000000000 65535 f \n";
  offsets.slice(1).forEach((offset) => { pdf += String(offset).padStart(10, "0") + " 00000 n \n"; });
  return pdf + "trailer\n<< /Size " + offsets.length + " /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF";
}

export function downloadDemoCertificate(certificate: DemoCertificate) {
  const url = URL.createObjectURL(new Blob([createDemoCertificatePdf(certificate)], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "demo-certificate.pdf";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
