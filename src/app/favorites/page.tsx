import type { Metadata } from "next";
import Link from "next/link";
import { Heart } from "lucide-react";

import { FavoritesBrowser } from "@/components/site/favorites-browser";

export const metadata: Metadata = {
  title: "Your favorites",
  description:
    "Your saved brands, stored privately in your browser — quick access to the brands you care about.",
};

export default function FavoritesPage() {
  return (
    <section className="container pb-24 pt-10 lg:pt-14">
      <div className="mb-8 max-w-2xl">
        <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight sm:text-4xl">
          <Heart className="h-7 w-7 text-rose-500" />
          Your favorites
        </h1>
        <p className="mt-2 text-muted-foreground">
          Brands you have saved — stored privately in your browser, no account
          needed.
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Tip: keep this page pinned, or{" "}
          <Link
            href="/brands?featured=true"
            className="underline underline-offset-2 hover:text-primary"
          >
            browse featured brands
          </Link>{" "}
          to add more.
        </p>
      </div>

      <FavoritesBrowser />
    </section>
  );
}
