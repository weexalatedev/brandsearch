"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";

import type { BrandColor } from "@/types/brand";

function contrastOn(hex: string): string {
  const clean = hex.replace("#", "");
  if (clean.length < 6) return "#000";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 150 ? "#000000" : "#ffffff";
}

/** Brand colour swatches with click-to-copy HEX. */
export function ColorPalette({ colors }: { colors: BrandColor[] }) {
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopied(hex);
      toast.success(`${hex} copied`);
      setTimeout(() => setCopied((current) => (current === hex ? null : current)), 1500);
    } catch {
      toast.error("Clipboard unavailable");
    }
  };

  return (
    <ul className="mt-4 space-y-2">
      {colors.map((color) => (
        <li key={color.hex}>
          <button
            type="button"
            onClick={() => void copy(color.hex)}
            className="flex w-full items-center gap-3 rounded-lg border bg-background p-2 text-left transition-colors hover:border-primary/50"
            aria-label={`Copy ${color.hex}`}
          >
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md ring-1 ring-black/10 dark:ring-white/20"
              style={{ backgroundColor: color.hex }}
            >
              {copied === color.hex && (
                <Check
                  className="h-4 w-4"
                  style={{ color: contrastOn(color.hex) }}
                />
              )}
            </span>
            <code className="text-sm font-medium">{color.hex}</code>
            {color.source && (
              <span className="ml-auto rounded bg-muted px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-muted-foreground">
                {color.source}
              </span>
            )}
            <Copy className="ml-auto h-3.5 w-3.5 text-muted-foreground" />
          </button>
        </li>
      ))}
    </ul>
  );
}
