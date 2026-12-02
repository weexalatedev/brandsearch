"use client";

import { Layers } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { COMPARE_MAX, useCompare } from "@/lib/compare";

interface CompareButtonProps {
  slug: string;
  name: string;
  className?: string;
}

/** Add/remove a brand from the compare tray (max 3, FIFO). */
export function CompareButton({ slug, name, className }: CompareButtonProps) {
  const { has, toggle, ready } = useCompare();
  const selected = ready && has(slug);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant={selected ? "secondary" : "outline"}
          size="icon"
          aria-label={selected ? `Remove ${name} from comparison` : `Add ${name} to comparison`}
          aria-pressed={selected}
          className={className}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            toggle(slug);
          }}
        >
          <Layers
            className={selected ? "h-4 w-4 text-primary" : "h-4 w-4"}
          />
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        {selected
          ? "Remove from comparison"
          : `Add to comparison (up to ${COMPARE_MAX})`}
      </TooltipContent>
    </Tooltip>
  );
}
