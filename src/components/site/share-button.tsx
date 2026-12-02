"use client";

import { Share2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

/** Share the current brand profile via the Web Share API (fallback: clipboard). */
export function ShareButton({ name, path }: { name: string; path: string }) {
  const share = async () => {
    const url = `${window.location.origin}${path}`;
    const shareData = {
      title: `${name} — BrandSearch`,
      text: `Check out ${name} on BrandSearch`,
      url,
    };

    if (typeof navigator.share === "function") {
      try {
        await navigator.share(shareData);
        return;
      } catch (error) {
        if ((error as Error)?.name === "AbortError") return;
        /* fall through to clipboard */
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard");
    } catch {
      toast.error("Could not copy the link");
    }
  };

  return (
    <Button variant="outline" size="icon" onClick={() => void share()} aria-label={`Share ${name}`}>
      <Share2 />
    </Button>
  );
}
