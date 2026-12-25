import type { Metadata } from "next";
import "@fontsource/material-symbols-outlined/400.css";
import "@fontsource/pt-sans/400.css";
import "@fontsource/pt-sans/700.css";
import "@fontsource/pt-mono/400.css";
import "@fontsource/public-sans/500.css";
import "@fontsource/public-sans/600.css";
import "@fontsource/public-sans/700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Somali Data Protection Authority — Public Information & Services",
  description: "Public information and services for the Somali Data Protection Authority.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
