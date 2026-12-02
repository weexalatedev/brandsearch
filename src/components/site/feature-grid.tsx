import { Bell, Code2, Palette, Zap, type LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
}

const FEATURES: Feature[] = [
  {
    icon: Zap,
    title: "Instant search",
    description:
      "⌘K anywhere on the site to fuzzy-search the entire directory — results render as you type.",
  },
  {
    icon: Palette,
    title: "Brand colours & logos",
    description:
      "Every profile ships with the official palette and logo, ready to copy as HEX with one click.",
  },
  {
    icon: Bell,
    title: "Push notifications",
    description:
      "Firebase Cloud Messaging keeps you posted when new brands land or profiles get refreshed.",
  },
  {
    icon: Code2,
    title: "API-first",
    description:
      "Everything the UI renders is available as JSON — /api/brands powers your own integrations.",
  },
];

export function FeatureGrid() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {FEATURES.map((feature) => (
        <Card
          key={feature.title}
          className="group transition-all duration-300 hover:-translate-y-1 hover:border-primary/40"
        >
          <CardContent className="space-y-3 p-6">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition-transform duration-300 group-hover:scale-110">
              <feature.icon className="h-5 w-5" />
            </span>
            <h3 className="font-semibold">{feature.title}</h3>
            <p className="text-sm text-muted-foreground">
              {feature.description}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
