"use client";

import { createContext, useContext, type ReactNode } from "react";
import Image from "next/image";
export const branding = {
  product: "CGAMS",
  organization: "Coast Guard Auxiliary",
  developer: "FWDP",
  disclaimer:
    "CGAMS is a proposed system demonstration. All records and transactions shown are fictional. This demonstration does not constitute official PCG or PCGA endorsement.",
};
const LogoContext = createContext<string | null>(null);
export function BrandingProvider({
  logo,
  children,
}: {
  logo: string | null;
  children: ReactNode;
}) {
  return <LogoContext.Provider value={logo}>{children}</LogoContext.Provider>;
}
export function Emblem({
  fallback = null,
  size = 42,
}: {
  fallback?: ReactNode;
  size?: number;
}) {
  const logo = useContext(LogoContext);
  return logo ? (
    <Image
      src={logo}
      alt="Philippine Coast Guard Auxiliary emblem"
      width={size}
      height={Math.round((size * 795) / 877)}
      unoptimized
      className="organization-emblem"
    />
  ) : (
    fallback
  );
}
