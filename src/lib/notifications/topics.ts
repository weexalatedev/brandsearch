/** Central registry of push-notification topics users can subscribe to. */
export interface NotificationTopic {
  slug: string;
  label: string;
  description: string;
}

export const NOTIFICATION_TOPICS: NotificationTopic[] = [
  {
    slug: "new-brands",
    label: "New brands",
    description: "Get a push when a new brand lands in the directory.",
  },
  {
    slug: "brand-updates",
    label: "Brand updates",
    description:
      "Fires when a brand's profile, colours or facts are refreshed.",
  },
];

const TOPIC_SLUGS = new Set(NOTIFICATION_TOPICS.map((t) => t.slug));

/** Topic name for per-brand watches (e.g. `brand:apple`). */
export function brandTopic(slug: string): string {
  return `brand:${slug}`;
}

/** Extract the brand slug from a per-brand topic, if it is one. */
export function slugFromBrandTopic(topic: string): string | null {
  const match = /^brand:([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(topic);
  return match ? match[1] : null;
}

export function isValidTopic(topic: string): boolean {
  if (TOPIC_SLUGS.has(topic)) return true;
  return slugFromBrandTopic(topic) !== null;
}

export function sanitizeTopics(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  return Array.from(
    new Set(
      input.filter(
        (t): t is string => typeof t === "string" && isValidTopic(t),
      ),
    ),
  );
}

