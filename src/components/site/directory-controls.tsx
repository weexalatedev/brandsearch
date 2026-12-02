"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Loader2, Search, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CategoryFacet } from "@/lib/brands/repository";

interface DirectoryControlsProps {
  categories: CategoryFacet[];
  total: number;
}

const SORT_OPTIONS = [
  { value: "name", label: "A – Z" },
  { value: "founded", label: "Oldest first" },
  { value: "recent", label: "Recently updated" },
];

/**
 * Search / category / sort controls. State lives in the URL so results are
 * shareable, bookmarkable and server-rendered (no client-side fetching).
 */
export function DirectoryControls({ categories, total }: DirectoryControlsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const category = searchParams.get("category") ?? "";
  const sort = searchParams.get("sort") ?? "name";

  const searchParamsRef = useRef(searchParams);
  searchParamsRef.current = searchParams;

  const navigate = (patch: Record<string, string | undefined>) => {
    const params = new URLSearchParams(searchParamsRef.current.toString());
    for (const [key, value] of Object.entries(patch)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    params.delete("page");
    const qs = params.toString();
    startTransition(() =>
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }),
    );
  };

  useEffect(() => {
    const current = searchParamsRef.current.get("q") ?? "";
    if (query === current) return;
    const timer = setTimeout(() => navigate({ q: query || undefined }), 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const hasFilters = Boolean(query) || Boolean(category) || sort !== "name";

  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-card sm:p-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search brands, industries or tags…"
            aria-label="Search brands"
            className="pl-9"
          />
        </div>

        <Select
          value={category || "all"}
          onValueChange={(value) =>
            navigate({ category: value === "all" ? undefined : value })
          }
        >
          <SelectTrigger className="md:w-56" aria-label="Filter by category">
            <SelectValue placeholder="All categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c.slug} value={c.slug}>
                {c.label} ({c.count})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={sort}
          onValueChange={(value) =>
            navigate({ sort: value === "name" ? undefined : value })
          }
        >
          <SelectTrigger className="md:w-44" aria-label="Sort brands">
            <SelectValue placeholder="Sort" />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span
          className="text-sm text-muted-foreground"
          aria-live="polite"
        >
          {isPending ? (
            <span className="inline-flex items-center gap-1.5">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Searching…
            </span>
          ) : (
            <>
              <strong className="font-semibold text-foreground">{total}</strong>{" "}
              brand{total === 1 ? "" : "s"} found
            </>
          )}
        </span>

        {category && (
          <Badge variant="secondary" className="gap-1">
            {categories.find((c) => c.slug === category)?.label ?? category}
          </Badge>
        )}
        {sort !== "name" && (
          <Badge variant="secondary">
            {SORT_OPTIONS.find((o) => o.value === sort)?.label}
          </Badge>
        )}
        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            className="h-7 gap-1 px-2 text-xs text-muted-foreground"
            onClick={() => {
              setQuery("");
              navigate({ q: undefined, category: undefined, sort: undefined });
            }}
          >
            <X className="h-3 w-3" /> Clear filters
          </Button>
        )}
      </div>
    </div>
  );
}
