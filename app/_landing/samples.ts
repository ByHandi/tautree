import type { Day } from "@/components/chart-parts";
import type { PublicProfile } from "@/lib/public-profile";

/** Made-up content for the landing page. The visuals are the real components, fed with this. */

type SampleLink = Pick<PublicProfile["links"][number], "type" | "title" | "url"> & {
  featured?: boolean;
};

function samplePage(
  id: string,
  page: Pick<PublicProfile, "name" | "bio" | "theme" | "buttonShape" | "buttonFill" | "font"> & {
    socials: string[];
    links: SampleLink[];
  },
): PublicProfile {
  return {
    ...page,
    id,
    username: id,
    image: null,
    avatarUrl: null,
    customTheme: null,
    suspended: false,
    contactEnabled: false,
    socials: page.socials.map((url) => ({ id: url, url })),
    links: page.links.map((link) => ({
      featured: false,
      ...link,
      id: link.title,
      thumbnail: null,
    })),
  };
}

export const SAMPLE_PAGES: PublicProfile[] = [
  samplePage("noor", {
    name: "Noor Records",
    bio: "New music every other Friday.",
    theme: "forest",
    buttonShape: "pill",
    buttonFill: "solid",
    font: "sans",
    socials: ["https://spotify.com", "https://instagram.com", "https://tiktok.com"],
    links: [
      { type: "LINK", title: "Latest single", url: "https://spotify.com", featured: true },
      { type: "HEADER", title: "Listen", url: null },
      { type: "LINK", title: "Spotify", url: "https://spotify.com" },
      { type: "LINK", title: "SoundCloud", url: "https://soundcloud.com" },
    ],
  }),
  samplePage("maya", {
    name: "Maya Studio",
    bio: "Ceramics, slow mornings, and a small shop.",
    theme: "sunset",
    buttonShape: "rounded",
    buttonFill: "solid",
    font: "sans",
    socials: ["https://instagram.com", "https://youtube.com", "https://x.com"],
    links: [
      { type: "LINK", title: "Spring collection", url: "https://example.com", featured: true },
      { type: "HEADER", title: "Shop and classes", url: null },
      { type: "LINK", title: "Online store", url: "https://example.com" },
      { type: "LINK", title: "Workshop dates", url: "https://example.com" },
    ],
  }),
  samplePage("theo", {
    name: "Theo Writes Code",
    bio: "Open source, talks, and a weekly newsletter.",
    theme: "dark",
    buttonShape: "square",
    buttonFill: "solid",
    font: "mono",
    socials: ["https://github.com", "https://youtube.com", "https://discord.com"],
    links: [
      { type: "LINK", title: "Newsletter", url: "https://substack.com", featured: true },
      { type: "HEADER", title: "Projects", url: null },
      { type: "LINK", title: "GitHub", url: "https://github.com" },
      { type: "LINK", title: "Conference talks", url: "https://youtube.com" },
    ],
  }),
];

/** The page in the middle, and the only one on phones. */
export const MAIN_SAMPLE = 1;

export const SAMPLE_GROUP = {
  title: "Shop and classes",
  links: [
    { type: "LINK", title: "Online store", url: "https://shop.example.com", note: null },
    { type: "LINK", title: "Workshop dates", url: "https://example.com/workshops", note: null },
    { type: "LINK", title: "Summer sale", url: "https://shop.example.com/sale", note: "Scheduled" },
  ],
} as const;

const DAILY_CLICKS = [
  12, 18, 15, 22, 30, 41, 36, 21, 19, 25, 28, 34, 52, 47, 26, 24, 31, 29, 38, 61, 55, 33, 30, 37,
  35, 44, 72, 64, 40, 43,
];

/** Thirty days in June; the year never shows. */
export const SAMPLE_CLICKS: Day[] = DAILY_CLICKS.map((count, i) => ({
  day: `2026-06-${String(i + 1).padStart(2, "0")}`,
  count,
}));

export const SAMPLE_SOURCES = [
  { label: "Instagram", value: 486 },
  { label: "YouTube", value: 231 },
  { label: "Direct", value: 148 },
];
