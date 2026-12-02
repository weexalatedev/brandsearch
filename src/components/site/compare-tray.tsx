"use client";

import { useRouter } from "next/navigation";
import { Layers, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { COMPARE_MAX, useCompare } from "@/lib/compare";

/**
 * Floating pill shown once brands are queued for comparison. Linking from any
 * brand profile, it navigates to /compare?brands=a,b,c when two or more are
 * selected.
 */
export function CompareTray() {
  const { items, ready, clear } = useCompare();
  const router = useRouter();

  if (!ready || items.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
      <div className="glass pointer-events-auto flex items-center gap-2 rounded-full p-2 pl-4 shadow-lg">
        <Layers className="h-4 w-4 shrink-0 text-primary" />
        <span className="text-sm font-medium">
          {items.length} selected
        </span>
        <Button
          size="sm"
          disabled={items.length < 2}
          onClick={() => router.push(`/compare?brands=${items.join(",")}`)}
        >
          Compare
        </Button>
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label="Clear comparison"
          onClick={clear}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
