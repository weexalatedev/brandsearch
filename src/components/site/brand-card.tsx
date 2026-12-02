import Link from "next/link";
import { ArrowUpRight, Star } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { FavoriteButton } from "@/components/site/favorite-button";
import { BrandAvatar } from "@/components/site/brand-avatar";
import { categoryLabel } from "@/lib/brands/categories";
import type { Brand } from "@/types/brand";

export function BrandCard({ brand }: { brand: Brand }) {
  return (
    <Link href={`/brands/${brand.slug}`} className="group block h-full">
      <Card className="group relative flex h-full flex-col p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-glow-sm">
        <FavoriteButton
          slug={brand.slug}
          name={brand.name}
          className="absolute right-3 top-3 opacity-80 transition-opacity group-hover:opacity-100"
        />

        <div className="flex items-center gap-3.5">
          <BrandAvatar
            name={brand.name}
            logo={brand.logo}
            color={brand.colors[0]?.hex}
            size={52}
            className="transition-transform duration-300 group-hover:scale-105"
          />
          <div className="min-w-0">
            <h3 className="flex items-center gap-1 truncate text-base font-semibold group-hover:text-primary">
              {brand.name}
              <ArrowUpRight className="h-4 w-0 shrink-0 text-primary transition-all duration-200 group-hover:w-4" />
            </h3>
            <p className="truncate text-xs text-muted-foreground">
              {brand.industry}
            </p>
          </div>
        </div>

        <p className="mt-4 line-clamp-2 text-sm text-muted-foreground">
          {brand.tagline || brand.description}
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
          {brand.featured && (
            <Badge variant="accent" className="gap-1 px-2 py-0">
              <Star className="h-3 w-3" /> Featured
            </Badge>
          )}
          <Badge variant="secondary" className="font-medium">
            {categoryLabel(brand.category)}
          </Badge>
          <div className="flex items-center gap-1">
            {brand.colors.slice(0, 4).map((color) => (
              <span
                key={color.hex}
                title={color.hex}
                className="h-3.5 w-3.5 rounded-full ring-1 ring-black/10 dark:ring-white/20"
                style={{ backgroundColor: color.hex }}
              />
            ))}
          </div>
          {brand.founded && (
            <span className="ml-auto text-xs text-muted-foreground">
              Est. {brand.founded}
            </span>
          )}
        </div>
      </Card>
    </Link>
  );
}

