"use client";

import { useEffect, useState } from "react";
import { Bell, BellRing, Loader2, Send, ShieldCheck, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { usePush } from "@/components/push/notification-provider";
import { NOTIFICATION_TOPICS, brandTopic, slugFromBrandTopic } from "@/lib/notifications/topics";
import { cn } from "@/lib/utils";

const PERMISSION_LABEL: Record<string, string> = {
  granted: "Allowed",
  denied: "Blocked",
  default: "Not asked yet",
};

/** Header bell + the notification preference sheet. */
export function NotificationCenter() {
  const push = usePush();
  const { subscribed, topics, busy } = push;
  const [watchedNames, setWatchedNames] = useState<Record<string, string>>({});

  // Resolve friendly names for watched brands (per-brand topics).
  useEffect(() => {
    const slugs = topics
      .map((topic) => slugFromBrandTopic(topic))
      .filter((slug): slug is string => Boolean(slug) && !watchedNames[slug]);
    if (slugs.length === 0) return;
    let cancelled = false;
    void Promise.all(
      slugs.map((slug) =>
        fetch(`/api/brands/${slug}`)
          .then((res) =>
            res.ok ? (res.json() as Promise<{ name: string }>) : null,
          )
          .then((brand) => (brand ? [slug, brand.name] : null))
          .catch(() => null),
      ),
    ).then((entries) => {
      if (cancelled) return;
      const found = entries.filter((entry): entry is [string, string] =>
        Boolean(entry),
      );
      if (found.length) {
        setWatchedNames((current) => ({ ...current, ...Object.fromEntries(found) }));
      }
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topics]);

  const watchedBrands = topics
    .map((topic) => slugFromBrandTopic(topic))
    .filter((slug): slug is string => Boolean(slug));

  const unwatch = (slug: string) => {
    void push.setTopics(
      topics.filter((topic) => topic !== brandTopic(slug)),
    );
  };

  const toggleTopic = (slug: string, checked: boolean) => {
    const next = checked
      ? Array.from(new Set([...topics, slug]))
      : topics.filter((t) => t !== slug);
    void push.setTopics(next);
  };

  const enableAll = () => void push.enable(NOTIFICATION_TOPICS.map((t) => t.slug));

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Notification settings"
          className="relative"
        >
          <Bell className={cn("h-[1.15rem] w-[1.15rem]", subscribed && "text-primary")} />
          {subscribed && (
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary animate-pulse-soft" />
          )}
        </Button>
      </SheetTrigger>

      <SheetContent className="flex w-full flex-col gap-6 sm:max-w-sm">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <BellRing className="h-4 w-4 text-primary" />
            Notifications
          </SheetTitle>
          <SheetDescription>
            Get instant push alerts when brands are added or updated — powered
            by Firebase Cloud Messaging.
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-col gap-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Browser permission</span>
            <Badge variant={push.permission === "granted" ? "default" : "secondary"}>
              {PERMISSION_LABEL[push.permission] ?? push.permission}
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Status</span>
            <Badge variant={subscribed ? "default" : "secondary"}>
              {subscribed ? "Subscribed" : push.configured ? "Not subscribed" : "Not configured"}
            </Badge>
          </div>
        </div>

        {!push.supported && (
          <p className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">
            This browser doesn&apos;t support web push. Try Chrome, Edge or
            Firefox (or Safari 16.4+ on iOS, installed to the home screen).
          </p>
        )}

        {push.supported && !push.configured && (
          <p className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">
            Firebase isn&apos;t configured on this deployment. Set
            <code className="mx-1 rounded bg-background px-1 py-0.5">
              NEXT_PUBLIC_FIREBASE_*
            </code>
            and
            <code className="mx-1 rounded bg-background px-1 py-0.5">
              NEXT_PUBLIC_FIREBASE_VAPID_KEY
            </code>
            to switch push on — see the README.
          </p>
        )}

        {push.configured && push.supported && (
          <>
            <div className="flex flex-col gap-4">
              {NOTIFICATION_TOPICS.map((topic) => (
                <div key={topic.slug} className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-sm font-medium leading-none">{topic.label}</p>
                    <p className="text-xs text-muted-foreground">{topic.description}</p>
                  </div>
                  <Switch
                    checked={topics.includes(topic.slug)}
                    disabled={busy || !push.ready}
                    onCheckedChange={(checked) => toggleTopic(topic.slug, checked)}
                    aria-label={`Toggle ${topic.label}`}
                  />
                </div>
              ))}
            </div>

            {watchedBrands.length > 0 && (
              <div className="flex flex-col gap-2">
                <p className="text-sm font-medium">Watched brands</p>
                <div className="flex flex-wrap gap-2">
                  {watchedBrands.map((slug) => (
                    <Badge key={slug} variant="secondary" className="gap-1 py-1 pl-2.5 pr-1">
                      {watchedNames[slug] ?? `#${slug}`}
                      <button
                        type="button"
                        onClick={() => unwatch(slug)}
                        aria-label={`Stop watching ${watchedNames[slug] ?? slug}`}
                        className="rounded-full p-0.5 transition-colors hover:bg-background/70"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  You get a push whenever one of these brands is updated.
                </p>
              </div>
            )}

            <Separator />

            <div className="mt-auto flex flex-col gap-2">
              {subscribed ? (
                <>
                  <Button onClick={() => void push.sendTest()} disabled={busy}>
                    {busy ? (
                      <Loader2 className="animate-spin" />
                    ) : (
                      <Send />
                    )}
                    Send test notification
                  </Button>
                  <Button variant="outline" onClick={() => void push.disable()} disabled={busy}>
                    Turn off notifications
                  </Button>
                </>
              ) : (
                <Button onClick={enableAll} disabled={busy || !push.ready}>
                  {busy ? <Loader2 className="animate-spin" /> : <BellRing />}
                  Enable push notifications
                </Button>
              )}
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <ShieldCheck className="h-3.5 w-3.5" />
                Your token is stored server-side and never shared.
              </p>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
