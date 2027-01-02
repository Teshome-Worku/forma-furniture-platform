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

export const metadata: Metadata = {
  title: "ZED Furniture | Furniture and interiors",
  description: "Furniture and interior visualization by ZED Furniture.",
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
        <Suspense fallback={<StorefrontStoreProvider products={[]}><Suspense fallback={<header aria-label="ZED Furniture site header" />}><StorefrontHeader /></Suspense><main id="main-content" aria-busy="true" /><StorefrontFooter /></StorefrontStoreProvider>}>
          <StorefrontShell>{children}</StorefrontShell>
        </Suspense>
      </body>
    </html>
  );
}
