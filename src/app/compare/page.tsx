import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Layers } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BrandAvatar } from "@/components/site/brand-avatar";
import { getBrandBySlug } from "@/lib/brands/repository";
import type { Brand } from "@/types/brand";

interface ComparePageProps {
  searchParams: Promise<{ brands?: string }>;
}

export const metadata: Metadata = {
  title: "Compare brands",
  description:
    "Compare up to three brands side by side — colours, founding year, headquarters, employees and official links.",
};

function parseSlugs(raw: string | undefined): string[] {
  return Array.from(
    new Set(
      (raw ?? "")
        .split(",")
        .map((slug) => slug.trim().toLowerCase())
        .filter(Boolean),
    ),
  ).slice(0, 3);
}

export default async function ComparePage({ searchParams }: ComparePageProps) {
  const { brands } = await searchParams;
  const slugs = parseSlugs(brands);
  const items = slugs
    .map((slug) => getBrandBySlug(slug))
    .filter((brand): brand is Brand => Boolean(brand));

  if (items.length < 2) {
    return (
      <section className="container pb-24 pt-10 lg:pt-14">
        <div className="mb-8">
          <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight sm:text-4xl">
            <Layers className="h-7 w-7 text-primary" />
            Compare brands
          </h1>
        </div>
        <Card className="mx-auto flex max-w-md flex-col items-center gap-3 p-10 text-center">
          <p className="text-5xl font-extrabold text-gradient">
            {items.length === 1 ? "1 of 2" : "0 of 2"}
          </p>
          <h2 className="text-lg font-semibold">
            Pick at least two brands first
          </h2>
          <p className="text-sm text-muted-foreground">
            Open any brand profile and hit the layers button to add it to the
            comparison tray — then come back here.
          </p>
          <Button asChild size="sm" className="mt-2">
            <Link href="/brands">Browse the directory</Link>
          </Button>
        </Card>
      </section>
    );
  }

  return (
    <section className="container pb-24 pt-10 lg:pt-14">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Compare brands
        </h1>
        <p className="mt-2 text-muted-foreground">
          {items.length} brands side by side — identities, facts and palettes.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {items.map((brand) => (
          <Card key={brand.id} className="flex h-full flex-col p-6">
            <div className="flex items-center gap-3">
              <BrandAvatar
                name={brand.name}
                logo={brand.logo}
                color={brand.colors[0]?.hex}
                size={56}
              />
              <div className="min-w-0">
                <CardTitle className="truncate text-lg">
                  <Link
                    href={`/brands/${brand.slug}`}
                    className="transition-colors hover:text-primary"
                  >
                    {brand.name}
                  </Link>
                </CardTitle>
                <Badge variant="secondary" className="mt-1">
                  {brand.industry}
                </Badge>
              </div>
            </div>

            <dl className="mt-5 space-y-2.5 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Founded</dt>
                <dd className="font-medium">
                  {brand.founded ?? "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Headquarters</dt>
                <dd className="text-right font-medium">
                  {brand.headquarters ?? "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Country</dt>
                <dd className="font-medium">{brand.country ?? "—"}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Employees</dt>
                <dd className="font-medium">{brand.employees ?? "—"}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Domain</dt>
                <dd className="truncate font-medium">{brand.domain}</dd>
              </div>
            </dl>

            <div className="mt-5">
              <p className="mb-2 text-xs uppercase tracking-wide text-muted-foreground">
                Palette
              </p>
              <div className="flex flex-wrap gap-1.5">
                {brand.colors.map((color) => (
                  <span
                    key={color.hex}
                    title={color.hex}
                    className="h-7 w-7 rounded-md ring-1 ring-black/10 dark:ring-white/20"
                    style={{ backgroundColor: color.hex }}
                  />
                ))}
              </div>
            </div>

            <div className="mt-auto pt-5">
              <Button asChild variant="outline" size="sm" className="w-full">
                <a
                  href={brand.website}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                >
                  Visit website <ExternalLink />
                </a>
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
