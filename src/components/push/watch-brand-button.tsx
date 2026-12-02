"use client";

import { useState } from "react";
import { Bell, Check } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { usePush } from "@/components/push/notification-provider";
import { brandTopic, NOTIFICATION_TOPICS } from "@/lib/notifications/topics";

interface WatchBrandButtonProps {
  slug: string;
  name: string;
}

/**
 * Per-brand FCM watch: subscribes the caller's token to the `brand:<slug>`
 * topic so they get a push whenever this brand's profile is updated.
 * When push isn't enabled yet, the first click sets it up (permission + token)
 * with this brand's topic included.
 */
export function WatchBrandButton({ slug, name }: WatchBrandButtonProps) {
  const push = usePush();
  const [pending, setPending] = useState(false);
  const topic = brandTopic(slug);
  const watching = push.subscribed && push.topics.includes(topic);
  const canPush = push.supported && push.configured;

  const onClick = async () => {
    if (!canPush) {
      toast.info("Push isn't set up on this deployment", {
        description: "Add the NEXT_PUBLIC_FIREBASE_* env vars to enable FCM.",
      });
      return;
    }
    setPending(true);
    try {
      if (watching) {
        const ok = await push.setTopics(
          push.topics.filter((existing) => existing !== topic),
        );
        if (ok) toast.success(`Stopped watching ${name}`);
      } else if (!push.subscribed) {
        const ok = await push.enable([
          ...NOTIFICATION_TOPICS.map((t) => t.slug),
          topic,
        ]);
        if (ok) {
          toast.success(`Watching ${name}`, {
            description: "You'll get a push when this brand is updated.",
          });
        }
      } else {
        const ok = await push.setTopics([...push.topics, topic]);
        if (ok) toast.success(`Watching ${name}`);
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <Button
      variant={watching ? "secondary" : "outline"}
      onClick={() => void onClick()}
      disabled={pending || !push.ready}
    >
      {watching ? <Check className="text-primary" /> : <Bell />}
      {watching ? "Watching" : "Watch updates"}
    </Button>
  );
}
