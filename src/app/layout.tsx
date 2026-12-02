import type { Metadata, Viewport } from "next";

import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { CompareTray } from "@/components/site/compare-tray";
import { siteConfig } from "@/lib/site";

import { Providers } from "./providers";
import "../styles/index.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — brand logos, colours & company facts`,
    template: `%s — ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  keywords: [
    "brand directory",
    "brand logos",
    "brand colors",
    "company facts",
    "brand search",
  ],
  icons: { icon: "/favicon.ico", apple: "/images/icon-180.png" },
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    locale: siteConfig.locale,
    url: siteConfig.url,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0d13" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html suppressHydrationWarning lang="en">
      <body className="flex min-h-dvh flex-col bg-background font-sans text-foreground">
        <Providers>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <CompareTray />
        </Providers>
      </body>
    </html>
  );
}
