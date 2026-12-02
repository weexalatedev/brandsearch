"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  Dices,
  Search,
  Sparkles,
} from "lucide-react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { BrandAvatar } from "@/components/site/brand-avatar";
import type { Brand } from "@/types/brand";
import { categoryLabel } from "@/lib/brands/categories";

interface SearchResponse {
  items: Brand[];
  total: number;
}

const MAX_RESULTS = 60;

/**
 * Global ⌘K / Ctrl+K brand search.
 *
 * Loads the directory index once, then filters client-side for instant
 * results; Enter on a query without a chosen brand jumps to the full
 * directory search.
 */
export function CommandSearch() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState<Brand[]>([]);
  const loaded = useRef(false);

  // Global hotkey + "/" shortcut
  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((value) => !value);
      }
      if (
        event.key === "/" &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey
      ) {
        const target = event.target as HTMLElement | null;
        if (
          target &&
          ["INPUT", "TEXTAREA"].includes(target.tagName)
        ) {
          return;
        }
        event.preventDefault();
        setOpen(true);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  // Lazily load the brand index the first time the palette opens.
  useEffect(() => {
    if (!open || loaded.current) return;
    loaded.current = true;
    fetch("/api/brands?pageSize=60")
      .then((res) => (res.ok ? (res.json() as Promise<SearchResponse>) : null))
      .then((data) => {
        if (data) setIndex(data.items);
      })
      .catch(() => undefined);
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return index.slice(0, 8);
    return index
      .filter((brand) =>
        [
          brand.name,
          brand.domain,
          brand.industry,
          brand.tagline,
          ...brand.tags,
        ]
          .join(" ")
          .toLowerCase()
          .includes(q),
      )
      .slice(0, 10);
  }, [index, query]);

  const runFullSearch = () => {
    setOpen(false);
    const q = query.trim();
    router.push(q ? `/brands?q=${encodeURIComponent(q)}` : "/brands");
  };

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput
        value={query}
        onValueChange={setQuery}
        placeholder="Search brands, industries, tags…"
      />
      <CommandList>
        {results.length === 0 && query.trim() ? (
          <CommandEmpty>No brands match “{query.trim()}”.</CommandEmpty>
        ) : (
          <CommandGroup heading="Brands">
            {results.map((brand) => (
              <CommandItem
                key={brand.id}
                value={brand.slug}
                onSelect={() => {
                  setOpen(false);
                  router.push(`/brands/${brand.slug}`);
                }}
                className="gap-3"
              >
                <BrandAvatar
                  name={brand.name}
                  logo={brand.logo}
                  color={brand.colors[0]?.hex}
                  size={32}
                  className="rounded-md"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{brand.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {brand.industry} · {categoryLabel(brand.category)}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        <CommandGroup heading="Actions">
          <CommandItem onSelect={runFullSearch} className="gap-2">
            <Search className="h-4 w-4" />
            Search the directory
            {query.trim() ? (
              <span className="text-muted-foreground">for “{query.trim()}”</span>
            ) : null}
          </CommandItem>
          <CommandItem
            onSelect={() => {
              setOpen(false);
              router.push("/brands?featured=true");
            }}
            className="gap-2"
          >
            <Sparkles className="h-4 w-4" />
            Browse featured brands
          </CommandItem>
          <CommandItem
            onSelect={() => {
              setOpen(false);
              router.push("/brands");
            }}
            className="gap-2"
          >
            <Building2 className="h-4 w-4" />
            All brands
          </CommandItem>
          <CommandItem
            onSelect={() => {
              setOpen(false);
              let list = index;
              void (async () => {
                if (!list.length) {
                  try {
                    const res = await fetch("/api/brands?pageSize=60");
                    if (res.ok) {
                      const data = (await res.json()) as SearchResponse;
                      list = data.items;
                    }
                  } catch {
                    /* no network — nothing to pick from */
                  }
                }
                if (list.length) {
                  const pick = list[Math.floor(Math.random() * list.length)];
                  router.push(`/brands/${pick.slug}`);
                } else {
                  router.push("/brands");
                }
              })();
            }}
            className="gap-2"
          >
            <Dices className="h-4 w-4" />
            Surprise me
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
