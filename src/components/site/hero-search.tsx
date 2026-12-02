"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const SUGGESTIONS = ["Apple", "sneakers", "fintech", "coffee", "luxury"];

/** Home hero search — navigates to the directory with the query in the URL. */
export function HeroSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const submit = (value: string) => {
    const q = value.trim();
    router.push(q ? `/brands?q=${encodeURIComponent(q)}` : "/brands");
  };

  return (
    <div className="mx-auto w-full max-w-xl space-y-3">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit(query);
        }}
        className="glass flex items-center gap-2 rounded-xl p-2 shadow-glow-sm"
      >
        <Search className="ml-2 h-5 w-5 shrink-0 text-muted-foreground" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search any brand — “Apple”, “sneakers”, “fintech”…"
          aria-label="Search brands"
          className="h-11 border-0 bg-transparent px-1 text-base focus-visible:ring-0 focus-visible:ring-offset-0"
        />
        <Button type="submit" size="lg" className="shrink-0">
          Search
        </Button>
      </form>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="text-xs text-muted-foreground">Try:</span>
        {SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => {
              setQuery(suggestion);
              submit(suggestion);
            }}
            className="rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
}
