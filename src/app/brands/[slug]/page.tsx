import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, ExternalLink, Globe, MapPin, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ColorPalette } from "@/components/site/color-palette";
import { ShareButton } from "@/components/site/share-button";
import { CompareButton } from "@/components/site/compare-button";
import { FavoriteButton } from "@/components/site/favorite-button";
import { WatchBrandButton } from "@/components/push/watch-brand-button";
import { BrandAvatar } from "@/components/site/brand-avatar";
import { BrandCard } from "@/components/site/brand-card";
import { categoryLabel } from "@/lib/brands/categories";
import {
  getBrandBySlug,
  getBrandSlugs,
  getRelatedBrands,
} from "@/lib/brands/repository";
import { absoluteUrl } from "@/lib/site";

interface BrandPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getBrandSlugs().map((slug) => ({ slug }));
}

/**
 * The dataset is fully known at build time, so unknown slugs are rejected at
 * the routing layer (real 404, no on-demand render attempt).
 */
export const dynamicParams = false;


export async function generateMetadata({
  params,
}: BrandPageProps): Promise<Metadata> {
  const { slug } = await params;
  const brand = getBrandBySlug(slug);
  if (!brand) return { title: "Brand not found" };
  const title = `${brand.name} — brand profile, logo & colours`;
  return {
    title,
    description: brand.description,
    alternates: { canonical: `/brands/${brand.slug}` },
    openGraph: {
      title,
      description: brand.description,
      url: absoluteUrl(`/brands/${brand.slug}`),
      images: brand.logo ? [{ url: brand.logo }] : undefined,
    },
  };
}

const SOCIAL_LABELS: Record<string, string> = {
  twitter: "X / Twitter",
  linkedin: "LinkedIn",
  instagram: "Instagram",
  facebook: "Facebook",
  youtube: "YouTube",
  github: "GitHub",
};

export default async function BrandPage({ params }: BrandPageProps) {
  const { slug } = await params;
  const brand = getBrandBySlug(slug);
  if (!brand) notFound();

  const related = getRelatedBrands(brand);

  const facts = [
    brand.founded
      ? { icon: CalendarDays, label: "Founded", value: String(brand.founded) }
      : null,
    brand.headquarters
      ? { icon: MapPin, label: "Headquarters", value: brand.headquarters }
      : null,
    brand.country
      ? { icon: Globe, label: "Country", value: brand.country }
      : null,
    brand.employees
      ? { icon: Users, label: "Employees", value: brand.employees }
      : null,
    { icon: null, label: "Industry", value: brand.industry },
    { icon: null, label: "Website", value: brand.domain },
  ].filter(
    (fact): fact is { icon: typeof Globe | null; label: string; value: string } =>
      Boolean(fact),
  );

  const socialLinks = Object.entries(brand.socials ?? {}).filter(
    (entry): entry is [string, string] => Boolean(entry[1]),
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: brand.name,
    url: brand.website,
    logo: brand.logo,
    description: brand.description,
    foundingDate: brand.founded ? String(brand.founded) : undefined,
    sameAs: socialLinks.map(([, url]) => url),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="container pb-24 pt-10">
        <nav className="mb-6 text-sm text-muted-foreground" aria-label="Breadcrumb">
          <Link href="/brands" className="transition-colors hover:text-primary">
            Brand directory
          </Link>
          <span className="px-2">/</span>
          <span className="text-foreground">{brand.name}</span>
        </nav>

        <Card className="relative overflow-hidden p-6 sm:p-8">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full opacity-25 blur-3xl"
            style={{ backgroundColor: brand.colors[0]?.hex ?? "hsl(var(--primary))" }}
          />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
            <BrandAvatar
              name={brand.name}
              logo={brand.logo}
              color={brand.colors[0]?.hex}
              size={88}
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  {brand.name}
                </h1>
                {brand.featured && <Badge variant="accent">Featured</Badge>}
              </div>
              <p className="mt-1 text-muted-foreground">{brand.tagline}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant="secondary">{categoryLabel(brand.category)}</Badge>
                <Badge variant="outline">{brand.domain}</Badge>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <Button asChild>
                <a href={brand.website} target="_blank" rel="noopener noreferrer nofollow">
                  Visit website <ExternalLink />
                </a>
              </Button>
              <WatchBrandButton slug={brand.slug} name={brand.name} />
              <ShareButton name={brand.name} path={`/brands/${brand.slug}`} />
              <FavoriteButton
                slug={brand.slug}
                name={brand.name}
                variant="labeled"
              />
              <CompareButton slug={brand.slug} name={brand.name} />
            </div>
          </div>
        </Card>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>About {brand.name}</CardTitle>
              </CardHeader>
              <CardContent className="leading-relaxed text-muted-foreground">
                {brand.description}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Company facts</CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {facts.map((fact) => (
                    <div
                      key={fact.label}
                      className="rounded-lg border bg-background p-3"
                    >
                      <dt className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted-foreground">
                        {fact.icon && <fact.icon className="h-3.5 w-3.5" />}
                        {fact.label}
                      </dt>
                      <dd className="mt-1 font-medium">{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Brand colours</CardTitle>
              </CardHeader>
              <CardContent>
                <ColorPalette colors={brand.colors} />
              </CardContent>
            </Card>

            {socialLinks.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Official links</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-2">
                  {socialLinks.map(([key, url]) => (
                    <Button
                      key={key}
                      asChild
                      variant="outline"
                      size="sm"
                      className="justify-start"
                    >
                      <a
                        href={url}
                        target="_blank"
                        rel="nofollow noopener noreferrer"
                      >
                        <ExternalLink />
                        {SOCIAL_LABELS[key] ?? key}
                      </a>
                    </Button>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {brand.tags.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2">
            {brand.tags.map((tag) => (
              <Link
                key={tag}
                href={`/brands?q=${encodeURIComponent(tag)}`}
                className="rounded-full border px-3 py-1 text-xs text-muted-foreground transition hover:border-primary hover:text-primary"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}

        {related.length > 0 && (
          <div className="mt-14">
            <h2 className="mb-6 text-xl font-bold tracking-tight">
              More in {categoryLabel(brand.category)}
            </h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <BrandCard key={item.id} brand={item} />
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
}
