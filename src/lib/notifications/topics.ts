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

export function isValidTopic(slug: string): boolean {
  return TOPIC_SLUGS.has(slug);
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
