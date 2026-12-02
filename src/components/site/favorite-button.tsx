"use client";

import { Heart } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useFavorites } from "@/lib/favorites";
import { cn } from "@/lib/utils";

interface FavoriteButtonProps {
  slug: string;
  name: string;
  /** `icon` = bare heart (cards), `labeled` = heart + text (profile page). */
  variant?: "icon" | "labeled";
  className?: string;
}

/** Toggle a brand in the local favorites watchlist. */
export function FavoriteButton({
  slug,
  name,
  variant = "icon",
  className,
}: FavoriteButtonProps) {
  const { has, toggle, ready } = useFavorites();
  const active = ready && has(slug);

  const button = (
    <Button
      variant={variant === "icon" ? "ghost" : active ? "secondary" : "outline"}
      size={variant === "icon" ? "icon-sm" : "sm"}
      aria-label={active ? `Remove ${name} from favorites` : `Save ${name} to favorites`}
      aria-pressed={active}
      className={cn(
        variant === "icon" &&
          "rounded-full border bg-background/80 shadow-sm backdrop-blur transition-colors hover:border-rose-300 hover:text-rose-500",
        active && "text-rose-500 hover:text-rose-500",
        className,
      )}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        toggle(slug);
      }}
    >
      <Heart className={cn("h-4 w-4", active && "fill-current")} />
      {variant === "labeled" && (active ? "Saved" : "Save")}
    </Button>
  );

  if (variant === "icon") return button;

  return <Tooltip>{(<TooltipTrigger asChild>{button}</TooltipTrigger>)}<TooltipContent>{active ? "Remove from favorites" : "Save to favorites"}</TooltipContent></Tooltip>;
}
