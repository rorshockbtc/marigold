/**
 * Marigold social data stories — shared types + X (free tier) formatter.
 *
 * Posts go out from the @chb_coop account ABOUT Marigold (Marigold has no account).
 * Asterisk handles scheduling/posting; Gemini owns that wiring (see docs/SOCIAL_PIPELINE.md).
 *
 * Hard rules enforced here:
 *  - 280 characters max per post (free X account). URLs count as 23 (t.co).
 *  - No PII, ever: county / state / country aggregates only.
 *  - Every post cites a source and year.
 */

export const X_MAX_CHARS = 280;
export const X_URL_WEIGHT = 23;

export type StorySlot = "morning-map" | "evening-thread";

export interface StoryPost {
  /** Body text WITHOUT the link; the link is appended by `formatPost`. */
  text: string;
  /** Path to a 1200×675 PNG chart card (rendered by src/lib/socialCardRenderer.ts). */
  image?: string;
  imageAlt?: string;
}

export interface DataStory {
  id: string;
  slot: StorySlot;
  title: string;
  /** e.g. "FHWA National Bridge Inventory, 2025" */
  source: string;
  /** Deep link into Marigold, e.g. /county?fips=37183 or /data-stories?starter=… */
  path: string;
  /** 1 post for morning maps; 2–4 posts for evening threads. */
  posts: StoryPost[];
  scope: "us" | "global";
  /** Set true only after a human (Kendall) has reviewed the batch. */
  approved: boolean;
}

const URL_RE = /https?:\/\/\S+/g;

/** X-weighted length: every URL counts as 23 chars regardless of length. */
export function xLength(text: string): number {
  const urls = text.match(URL_RE) ?? [];
  const stripped = text.replace(URL_RE, "");
  return [...stripped].length + urls.length * X_URL_WEIGHT;
}

export function formatPost(post: StoryPost, url?: string): string {
  return url ? `${post.text}\n${url}` : post.text;
}

export interface CheckResult {
  ok: boolean;
  problems: string[];
}

const PII_PATTERNS: Array<[RegExp, string]> = [
  [/\b\d{5}-\d{4}\b/, "ZIP+4"],
  [/\bP\.?\s?O\.?\s?BOX\s*\d+/i, "P.O. Box number"],
  [/\b\d{1,5}\s+[A-Z][a-z]+\s+(St|Rd|Ave|Dr|Ln|Blvd)\b/, "street address"],
  [/\b1\d{8,9}\b/, "voter-ID-like number"],
];

export function checkStory(story: DataStory, baseUrl = "https://marigoldinsights.org"): CheckResult {
  const problems: string[] = [];
  if (!story.source) problems.push("missing source");
  if (story.slot === "morning-map" && story.posts.length !== 1) problems.push("morning map must be 1 post");
  if (story.slot === "evening-thread" && (story.posts.length < 2 || story.posts.length > 4))
    problems.push("evening thread must be 2–4 posts");
  story.posts.forEach((p, i) => {
    const isLast = i === story.posts.length - 1;
    const full = formatPost(p, isLast ? `${baseUrl}${story.path}` : undefined);
    const len = xLength(full);
    if (len > X_MAX_CHARS) problems.push(`post ${i + 1} is ${len}/${X_MAX_CHARS} chars`);
    if (p.image && !p.imageAlt) problems.push(`post ${i + 1} image has no alt text`);
    for (const [rx, label] of PII_PATTERNS) if (rx.test(p.text)) problems.push(`post ${i + 1} may contain ${label}`);
  });
  return { ok: problems.length === 0, problems };
}
