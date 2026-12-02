import Link from "next/link";

import { Separator } from "@/components/ui/separator";

const RESOURCES = [
  { href: "/brands", label: "Brand directory" },
  { href: "/brands?featured=true", label: "Featured brands" },
  { href: "/favorites", label: "Your favorites" },
  { href: "/compare?brands=apple,google", label: "Compare example" },
  { href: "/sitemap.xml", label: "Sitemap" },
];

const API = [
  { href: "/api/brands", label: "GET /api/brands" },
  { href: "/api/brands/apple", label: "GET /api/brands/:slug" },
  {
    href: "/api/brands/export?format=csv",
    label: "GET /api/brands/export (CSV)",
  },
  {
    href: "/api/brands/export?format=json",
    label: "GET /api/brands/export (JSON)",
  },
  { href: "/api/notifications/status?token=demo", label: "Notification status" },
];

export function Footer() {
  return (
    <footer className="border-t bg-muted/40">
      <div className="container flex flex-col gap-10 py-12 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-sm space-y-3">
          <div className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo/logo.svg"
              alt=""
              width={24}
              height={24}
              className="hidden dark:block"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo/logo-2.svg"
              alt=""
              width={24}
              height={24}
              className="dark:hidden"
            />
            <span className="text-base font-bold tracking-tight">
              Brand<span className="text-primary">Search</span>
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            A searchable directory of the world&apos;s most recognisable brands —
            logos, brand colours, industries, headquarters and official links.
          </p>
        </div>

        <div className="flex flex-wrap gap-16">
          <div>
            <h3 className="mb-3 text-sm font-semibold">Explore</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {RESOURCES.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="transition-colors hover:text-primary">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-3 text-sm font-semibold">API</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {API.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="transition-colors hover:text-primary">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <Separator />

      <div className="container flex flex-col items-center justify-between gap-2 py-6 text-xs text-muted-foreground sm:flex-row">
        <p>© {new Date().getFullYear()} BrandSearch. All brand assets belong to their owners.</p>
        <p>Deployed on Cloudflare Workers · Notifications by Firebase Cloud Messaging</p>
      </div>
    </footer>
  );
}
