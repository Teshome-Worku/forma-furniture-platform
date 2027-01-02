import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { StorefrontStoreProvider } from "@/components/providers/storefront-store-provider";
import { StorefrontFooter } from "@/components/storefront-footer";
import { StorefrontHeader } from "@/components/storefront-header";
import { getProducts } from "@/data/catalog.server";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://zedfurniture.kenandev.tech"
).replace(/\/$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "ZED Furniture | Contemporary Furniture & 3D Showroom",
    template: "%s",
  },
  description:
    "Contemporary furniture crafted in solid walnut, natural oak, and woven bouclé. Browse collections, inspect pieces in interactive 3D, request custom builds, and track orders.",
  keywords: [
    "ZED Furniture",
    "contemporary furniture",
    "Ethiopian furniture",
    "Addis Ababa furniture",
    "3D furniture showroom",
    "walnut furniture",
    "interior design",
  ],
  openGraph: {
    type: "website",
    siteName: "ZED Furniture",
    title: "ZED Furniture | Contemporary Furniture & 3D Showroom",
    description:
      "Thoughtfully crafted furniture in solid walnut, natural oak, and woven bouclé — previewed in interactive 3D.",
    url: SITE_URL,
  },
  twitter: {
    card: "summary_large_image",
    title: "ZED Furniture | Contemporary Furniture & 3D Showroom",
    description:
      "Thoughtfully crafted furniture in solid walnut, natural oak, and woven bouclé — previewed in interactive 3D.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

async function StorefrontShell({ children }: { children: ReactNode }) {
  const products = await getProducts();
  return (
    <StorefrontStoreProvider products={products}>
      <Suspense fallback={<header aria-label="ZED Furniture site header" />}><StorefrontHeader /></Suspense>
      {children}
      <StorefrontFooter />
    </StorefrontStoreProvider>
  );
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${cormorant.variable} ${manrope.variable} h-full antialiased`}>
      <body className="min-h-full">
        <a className="skip-link" href="#main-content">
          Skip to main content
        </a>
        <Suspense
          fallback={
            <StorefrontStoreProvider products={[]}>
              <Suspense fallback={<header aria-label="ZED Furniture site header" />}>
                <StorefrontHeader />
              </Suspense>
              <main
                id="main-content"
                aria-busy="true"
                style={{
                  minHeight: "calc(100svh - var(--forma-header-height, 88px))",
                  background: "var(--forma-color-warm-ivory, #F5F2EC)",
                }}
              />
              <StorefrontFooter />
            </StorefrontStoreProvider>
          }
        >
          <StorefrontShell>{children}</StorefrontShell>
        </Suspense>
      </body>
    </html>
  );
}
