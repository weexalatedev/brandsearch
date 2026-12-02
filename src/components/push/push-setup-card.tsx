"use client";

import { BellRing, Loader2, Send, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { usePush } from "@/components/push/notification-provider";
import { NOTIFICATION_TOPICS } from "@/lib/notifications/topics";

/**
 * Home-page call-to-action that walks the visitor through enabling
 * FCM web-push notifications in one click.
 */
export function PushSetupCard() {
  const push = usePush();
  const allTopics = NOTIFICATION_TOPICS.map((t) => t.slug);
  const canEnable = push.supported && push.configured;

  return (
    <Card className="relative overflow-hidden border-primary/25 bg-gradient-to-br from-primary/10 via-background to-background">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full bg-primary/25 blur-3xl"
      />
      <CardHeader>
        <div className="flex items-center gap-2">
          <Badge variant="accent">
            <Sparkles className="mr-1 h-3 w-3" /> New
          </Badge>
          <CardTitle className="text-xl">Never miss a brand drop</CardTitle>
        </div>
        <CardDescription>
          Turn on web push and we&apos;ll ping you the moment a new brand lands
          or a profile gets refreshed. One click, no account.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-3">
        {push.subscribed ? (
          <>
            <Badge variant="default" className="h-8 px-3">
              Subscribed
            </Badge>
            <Button variant="outline" size="sm" onClick={() => void push.sendTest()} disabled={push.busy}>
              {push.busy ? <Loader2 className="animate-spin" /> : <Send />}
              Send a test
            </Button>
            <Button variant="ghost" size="sm" onClick={() => void push.disable()} disabled={push.busy}>
              Turn off
            </Button>
          </>
        ) : (
          <Button
            size="lg"
            disabled={!canEnable || push.busy || !push.ready}
            onClick={() => void push.enable(allTopics)}
            className="shadow-glow-sm"
          >
            {push.busy ? (
              <Loader2 className="animate-spin" />
            ) : (
              <BellRing />
            )}
            Enable push notifications
          </Button>
        )}
        {!canEnable && (
          <p className="text-xs text-muted-foreground">
            Push needs Firebase env config on this deployment — see README.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
