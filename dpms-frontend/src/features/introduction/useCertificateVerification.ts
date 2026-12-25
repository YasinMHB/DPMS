"use client";

import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { verifyCertificate } from "@/services/public-site.service";

export function useCertificateVerification() {
  const router = useRouter();
  return (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const input = event.currentTarget.querySelector<HTMLInputElement>("#cert-input");
    const result = verifyCertificate(input?.value ?? "");
    router.push("/verify-certificate?state=loading");
    window.setTimeout(() => router.push(result.kind === "found"
      ? "/verify-certificate?ref=" + encodeURIComponent(result.certificate.verificationReference)
      : "/verify-certificate?state=invalid"), 300);
  };
}
