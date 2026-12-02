"use client";

import { useEffect } from "react";
import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="container flex flex-1 items-center justify-center py-24">
      <Card className="flex max-w-md flex-col items-center gap-4 p-10 text-center">
        <p className="text-6xl font-extrabold text-destructive">Oops</p>
        <h1 className="text-xl font-semibold">Something went wrong</h1>
        <p className="text-sm text-muted-foreground">
          An unexpected error occurred while rendering this page. It has been
          logged — try again.
        </p>
        <Button onClick={reset} className="mt-2">
          <RefreshCw /> Try again
        </Button>
      </Card>
    </section>
  );
}
