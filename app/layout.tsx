import type { Metadata } from "next";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import "./routes.css";
import "./pqc.css";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = {
  title: "SiteForensic | Website Intelligence & x402 Protocol",
  description: "Instant full-stack website intelligence, security posture, and post-quantum readiness.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
