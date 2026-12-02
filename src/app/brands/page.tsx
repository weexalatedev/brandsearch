import Link from "next/link";
import type { Metadata } from "next";
import { SearchX } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BrandCard } from "@/components/site/brand-card";
import { DirectoryControls } from "@/components/site/directory-controls";
import { Pagination } from "@/components/site/pagination";
import {
  getCategoryFacets,
  getPopularTags,
  listBrands,
  type BrandSort,
} from "@/lib/brands/repository";

const SORTS = ["name", "founded", "recent"] as const;

export const metadata: Metadata = {
  title: "Brand directory — logos, colours & company facts",
  description:
    "Browse and search a curated directory of brands. Filter by industry and explore logos, brand colours, headquarters and official links.",
  alternates: { canonical: "/brands" },
};

interface BrandsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function BrandsPage({ searchParams }: BrandsPageProps) {
  const sp = await searchParams;
  const q = first(sp.q);
  const category = first(sp.category);
  const sortParam = first(sp.sort);
  const sort: BrandSort = (SORTS as readonly string[]).includes(sortParam ?? "")
    ? (sortParam as BrandSort)
    : "name";
  const page = Number(first(sp.page) ?? "1") || 1;

  const result = listBrands({ q, category, sort, page });
  const categories = getCategoryFacets();
  const popularTags = getPopularTags(12);

  // Preserve the active filters when paging.
  const makeHref = (target: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    if (sort !== "name") params.set("sort", sort);
    if (target > 1) params.set("page", String(target));
    const qs = params.toString();
    return qs ? `/brands?${qs}` : "/brands";
  };

  return (
    <section className="container pb-24 pt-10 lg:pt-14">
      <div className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Brand directory
        </h1>
        <p className="mt-2 text-muted-foreground">
          Explore logos, brand colours, industries and company facts from a
          curated directory of the world&apos;s most recognisable brands.
        </p>
      </div>

      <DirectoryControls categories={categories} total={result.total} />

      {!q && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground">Popular tags:</span>
          {popularTags.map((tag) => (
            <Link key={tag} href={`/brands?q=${encodeURIComponent(tag)}`}>
              <Badge
                variant="outline"
                className="cursor-pointer font-normal transition-colors hover:border-primary/50 hover:text-primary"
              >
                #{tag}
              </Badge>
            </Link>
          ))}
        </div>
      )}

      {result.items.length === 0 ? (
        <Card className="mx-auto mt-12 flex max-w-md flex-col items-center gap-3 p-10 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
            <SearchX className="h-6 w-6 text-muted-foreground" />
          </span>
          <h2 className="text-lg font-semibold">No brands found</h2>
          <p className="text-sm text-muted-foreground">
            Try a different search term or clear the category filter.
          </p>
          <Button asChild variant="outline" size="sm" className="mt-2">
            <Link href="/brands">Clear all filters</Link>
          </Button>
        </Card>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {result.items.map((brand) => (
            <BrandCard key={brand.id} brand={brand} />
          ))}
        </div>
      )}

      <Pagination
        page={result.page}
        totalPages={result.totalPages}
        makeHref={makeHref}
      />
    </section>
  );
}

