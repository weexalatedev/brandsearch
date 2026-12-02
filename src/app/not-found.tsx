import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function NotFound() {
  return (
    <section className="container flex flex-1 items-center justify-center py-24">
      <Card className="flex max-w-md flex-col items-center gap-4 p-10 text-center">
        <p className="text-7xl font-extrabold text-gradient">404</p>
        <h1 className="text-xl font-semibold">This brand doesn&apos;t exist (yet)</h1>
        <p className="text-sm text-muted-foreground">
          The page you&apos;re looking for was moved, renamed or never existed.
          Try the directory or search for a brand instead.
        </p>
        <div className="mt-2 flex gap-2">
          <Button asChild>
            <Link href="/">
              <ArrowLeft /> Back home
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/brands">
              <Search /> Browse brands
            </Link>
          </Button>
        </div>
      </Card>
    </section>
  );
}
