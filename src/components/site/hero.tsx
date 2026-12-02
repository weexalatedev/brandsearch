import Link from "next/link";
import { ArrowRight, Bell, Zap } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HeroSearch } from "@/components/site/hero-search";
import { CATEGORIES } from "@/lib/brands/categories";
import { getAllBrands } from "@/lib/brands/repository";

export function Hero() {
  const brands = getAllBrands();
  const colorCount = brands.reduce(
    (sum, brand) => sum + brand.colors.length,
    0,
  );

  const stats = [
    { value: `${brands.length}`, label: "Brands" },
    { value: `${CATEGORIES.length}`, label: "Categories" },
    { value: `${colorCount}`, label: "Brand colours" },
  ];

  return (
    <section className="relative overflow-hidden">
      {/* Backdrop: grid + glow blobs */}
      <div aria-hidden className="absolute inset-0 bg-grid bg-grid-fade" />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[720px] -translate-x-1/2 rounded-full bg-primary/25 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute right-[10%] top-40 h-40 w-40 rounded-full bg-fuchsia-500/20 blur-3xl animate-float"
      />

      <div className="container relative flex flex-col items-center gap-6 py-24 text-center lg:py-32">
        <Badge variant="accent" className="gap-1.5 px-3 py-1 text-xs">
          <Zap className="h-3.5 w-3.5" />
          Logos · colours · company facts — one search away
        </Badge>

        <h1 className="max-w-3xl text-balance text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
          Search any brand.{" "}
          <span className="text-gradient">Instantly.</span>
        </h1>

        <p className="max-w-2xl text-balance text-base text-muted-foreground sm:text-lg">
          BrandSearch is a curated directory of the world&apos;s most recognisable
          brands — explore logos, palettes, industries and official links, with
          real-time search and push alerts when brands change.
        </p>

        <HeroSearch />

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button asChild size="lg" variant="outline">
            <Link href="/brands">
              Browse the directory
              <ArrowRight />
            </Link>
          </Button>
          <Button asChild size="lg" variant="ghost">
            <Link href="/#notify">
              <Bell /> Get brand alerts
            </Link>
          </Button>
        </div>

        <dl className="grid grid-cols-3 gap-6 pt-10 sm:gap-16">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col items-center gap-1">
              <dt className="order-2 text-xs text-muted-foreground">
                {stat.label}
              </dt>
              <dd className="order-1 text-3xl font-extrabold tracking-tight text-gradient">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
