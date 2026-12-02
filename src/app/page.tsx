import Link from "next/link";
import { ArrowRight, Compass, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PushSetupCard } from "@/components/push/push-setup-card";
import { BrandAvatar } from "@/components/site/brand-avatar";
import { BrandCard } from "@/components/site/brand-card";
import { CategoryGrid } from "@/components/site/category-grid";
import { FeatureGrid } from "@/components/site/feature-grid";
import { Hero } from "@/components/site/hero";
import {
  getAllBrands,
  getCategoryFacets,
  getFeaturedBrands,
} from "@/lib/brands/repository";
import { CATEGORIES } from "@/lib/brands/categories";

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center">
      <Badge variant="accent" className="mb-3 gap-1">
        <Sparkles className="h-3 w-3" /> {eyebrow}
      </Badge>
      <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
      {description && (
        <p className="mt-3 text-balance text-muted-foreground">{description}</p>
      )}
    </div>
  );
}

export default function Home() {
  const featured = getFeaturedBrands(8);
  const facets = getCategoryFacets();
  const brandCount = getAllBrands().length;

  // "Brand of the day" — deterministic per UTC day (frozen at build time).
  const dayIndex = Math.floor(Date.now() / 86_400_000);
  const brandOfDay = getAllBrands()[dayIndex % brandCount];

  return (
    <>
      <Hero />

      <section className="container py-20">
        <SectionHeading
          eyebrow="Featured"
          title="Brands everyone knows"
          description="Hand-picked profiles with verified logos, palettes and company facts."
        />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((brand) => (
            <BrandCard key={brand.id} brand={brand} />
          ))}
        </div>
        <div className="mt-8 text-center">
          <Button asChild variant="outline">
            <Link href="/brands">
              View all brands <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>

      <section className="container pb-4">
        <Card className="relative overflow-hidden border-primary/25 bg-gradient-to-br from-primary/10 via-background to-background p-6 sm:p-8">
          <div
            aria-hidden
            className="pointer-events-none absolute -left-24 -top-24 h-56 w-56 rounded-full bg-primary/20 blur-3xl"
          />
          <div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <div className="flex flex-1 items-center gap-4">
              <BrandAvatar
                name={brandOfDay.name}
                logo={brandOfDay.logo}
                color={brandOfDay.colors[0]?.hex}
                size={72}
                className="shadow-glow-sm"
              />
              <div className="min-w-0">
                <Badge variant="accent" className="mb-1.5 gap-1">
                  <Sparkles className="h-3 w-3" /> Brand of the day
                </Badge>
                <h2 className="truncate text-xl font-bold tracking-tight">
                  {brandOfDay.name}
                </h2>
                <p className="line-clamp-1 text-sm text-muted-foreground">
                  {brandOfDay.tagline || brandOfDay.description}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button asChild variant="outline">
                <Link href={`/brands/${brandOfDay.slug}`}>
                  View profile <ArrowRight />
                </Link>
              </Button>
            </div>
          </div>
        </Card>
      </section>

      <section className="container py-16">
        <SectionHeading
          eyebrow="Browse"
          title="Explore by category"
          description="From tech to luxury — jump straight into the industries you care about."
        />
        <CategoryGrid facets={facets} />
      </section>

      <section className="container py-20">
        <SectionHeading
          eyebrow="Why BrandSearch"
          title="Built for builders"
          description="Everything you need to explore brand identities, wired for speed."
        />
        <FeatureGrid />
      </section>

      <section id="notify" className="container pb-24">
        <div className="mx-auto max-w-2xl">
          <PushSetupCard />
        </div>
      </section>

      <section className="border-t bg-muted/30">
        <div className="container flex flex-col items-center gap-4 py-16 text-center">
          <Compass className="h-8 w-8 text-primary" />
          <h2 className="max-w-xl text-2xl font-bold tracking-tight sm:text-3xl">
            Start exploring the brand universe
          </h2>
          <p className="max-w-md text-sm text-muted-foreground">
            {brandCount} curated brands across {CATEGORIES.length} industries,
            with search, filters and a public JSON API.
          </p>
          <Button asChild size="lg" className="shadow-glow-sm">
            <Link href="/brands">
              Open the directory <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>
    </>
  );
}

