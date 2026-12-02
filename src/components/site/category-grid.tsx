import Link from "next/link";
import {
  Car,
  Clapperboard,
  Coffee,
  Cpu,
  Gem,
  HeartPulse,
  Landmark,
  Shirt,
  ShoppingBag,
  Plane,
  type LucideIcon,
} from "lucide-react";

import { Card } from "@/components/ui/card";
import { CATEGORIES } from "@/lib/brands/categories";
import type { CategoryFacet } from "@/lib/brands/repository";

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  technology: Cpu,
  fashion: Shirt,
  "food-beverage": Coffee,
  automotive: Car,
  finance: Landmark,
  retail: ShoppingBag,
  media: Clapperboard,
  health: HeartPulse,
  travel: Plane,
  luxury: Gem,
};

const CATEGORY_HUES: Record<string, string> = {
  technology: "text-indigo-500 bg-indigo-500/10",
  fashion: "text-rose-500 bg-rose-500/10",
  "food-beverage": "text-amber-500 bg-amber-500/10",
  automotive: "text-sky-500 bg-sky-500/10",
  finance: "text-emerald-500 bg-emerald-500/10",
  retail: "text-orange-500 bg-orange-500/10",
  media: "text-fuchsia-500 bg-fuchsia-500/10",
  health: "text-red-500 bg-red-500/10",
  travel: "text-cyan-500 bg-cyan-500/10",
  luxury: "text-yellow-500 bg-yellow-500/10",
};

export function CategoryGrid({ facets }: { facets: CategoryFacet[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {facets.map((facet) => {
        const Icon = CATEGORY_ICONS[facet.slug] ?? Cpu;
        const hue = CATEGORY_HUES[facet.slug] ?? "text-primary bg-primary/10";
        return (
          <Link key={facet.slug} href={`/brands?category=${facet.slug}`}>
            <Card className="flex h-full flex-col items-center gap-2 p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-glow-sm">
              <span
                className={`flex h-11 w-11 items-center justify-center rounded-lg ${hue}`}
              >
                <Icon className="h-5 w-5" />
              </span>
              <span className="text-sm font-semibold leading-tight">
                {facet.label}
              </span>
              <span className="text-xs text-muted-foreground">
                {facet.count} brand{facet.count === 1 ? "" : "s"}
              </span>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
