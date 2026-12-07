import { BrandingProvider } from "./branding";
import { Suspense } from "react";
import Presentation from "./presentation";
import type { Metadata } from "next";
import "./style.css";
export const metadata: Metadata = {
  title: "CGAMS | Coast Guard Auxiliary Management System",
  description: "FWDP concept demonstration",
  icons: { icon: "/cgams-icon.svg", apple: "/cgams-192.png" },
  manifest: "/manifest.webmanifest",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <BrandingProvider
          logo={
            process.env.CGAMS_BRANDING === "neutral"
              ? null
              : "/branding/pcga-logo.webp"
          }
        >
          <Suspense>
            <Presentation />
          </Suspense>
          {children}
        </BrandingProvider>
      </body>
    </html>
  );
}
