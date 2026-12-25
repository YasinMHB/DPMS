import fs from "node:fs";

for (const name of ["CertificateDefaultScreen", "CertificateExpiredScreen", "CertificateInvalidScreen", "CertificateLoadingScreen", "CertificateSuspendedScreen"]) {
  const file = "src/features/introduction/screens/" + name + ".tsx";
  let source = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  if (source.includes("useCertificateVerification")) continue;
  source = source.replace('"use client";', '"use client";\nimport { useCertificateVerification } from "@/features/introduction/useCertificateVerification";')
    .replace(/import \{ useRouter \} from "next\/navigation";\n/, "")
    .replace("import { getCertificateByNumber, verifyCertificate }", "import { getCertificateByNumber }")
    .replace(/  const router = useRouter\(\);\n  function handleCertificateSubmit[^\n]*\n/, "")
    .replace(/(export function \w+\(\) \{\n)/, "$1  const handleCertificateSubmit = useCertificateVerification();\n")
    .replace('<form id="verify-form" className=', '<form id="verify-form" onSubmit={handleCertificateSubmit} className=');
  fs.writeFileSync(file, source);
}
