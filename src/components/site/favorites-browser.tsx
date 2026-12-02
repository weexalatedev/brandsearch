"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { HeartOff } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BrandCard } from "@/components/site/brand-card";
import { useFavorites } from "@/lib/favorites";
import type { Brand } from "@/types/brand";

/**
 * Client-side favorites browser: pulls the directory index once and filters
 * it by the slugs saved in localStorage (favorites never leave the device).
 */
export function FavoritesBrowser() {
  const { items: slugs, ready } = useFavorites();
  const [brands, setBrands] = useState<Brand[] | null>(null);

  // Directory index is tiny (31 brands); one fetch, cached for the session.
  useEffect(() => {
    let cancelled = false;
    fetch("/api/brands?pageSize=60")
      .then((res) =>
        res.ok ? (res.json() as Promise<{ items: Brand[] }>) : null,
      )
      .then((data) => {
        if (!cancelled && data) setBrands(data.items);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  if (!ready || (!brands && slugs.length > 0)) {
    return (
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-44 rounded-xl" />
        ))}
      </div>
    );
  }

  if (slugs.length === 0) {
    return (
      <Card className="mx-auto mt-12 flex max-w-md flex-col items-center gap-3 p-10 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
          <HeartOff className="h-6 w-6 text-muted-foreground" />
        </span>
        <h2 className="text-lg font-semibold">No favorites yet</h2>
        <p className="text-sm text-muted-foreground">
          Tap the heart on any brand card to keep it here for quick access.
        </p>
        <Button asChild size="sm" className="mt-2">
          <Link href="/brands">Browse brands</Link>
        </Button>
      </Card>
    );
  }

  const favoriteBrands = slugs
    .map((slug) => brands?.find((brand) => brand.slug === slug))
    .filter((brand): brand is Brand => Boolean(brand));

  const missing = slugs.length - favoriteBrands.length;

  return (
    <>
      {missing > 0 && (
        <p className="mt-4 text-xs text-muted-foreground">
          {missing} saved brand{missing === 1 ? " was" : "s were"} removed from
          the directory and have been skipped.
        </p>
      )}
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {favoriteBrands.map((brand) => (
          <BrandCard key={brand.id} brand={brand} />
        ))}
      </div>
    </>
  );
}

