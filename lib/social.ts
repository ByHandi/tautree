/**
 * Detect the social platform behind a link URL so the public page can show a
 * recognizable brand icon. Pure (URL string -> platform id) and host-driven, so
 * it's trivially testable and decoupled from the icon assets.
 */

/** Max number of social icons a profile can show in its header. */
export const SOCIAL_MAX = 8;

/** Registrable host -> platform id. Subdomains (e.g. open.spotify.com) match. */
const HOST_PLATFORM: Record<string, string> = {
  "github.com": "github",
  "x.com": "x",
  "twitter.com": "x",
  "t.co": "x",
  "instagram.com": "instagram",
  "youtube.com": "youtube",
  "youtu.be": "youtube",
  "tiktok.com": "tiktok",
  "facebook.com": "facebook",
  "fb.com": "facebook",
  "twitch.tv": "twitch",
  "discord.com": "discord",
  "discord.gg": "discord",
  "spotify.com": "spotify",
  "threads.net": "threads",
  "threads.com": "threads",
  "whatsapp.com": "whatsapp",
  "wa.me": "whatsapp",
  "t.me": "telegram",
  "telegram.me": "telegram",
  "telegram.org": "telegram",
  "soundcloud.com": "soundcloud",
  "dribbble.com": "dribbble",
  "behance.net": "behance",
  "medium.com": "medium",
  "substack.com": "substack",
};

/** Returns a platform id (e.g. "github") or null when unrecognized/invalid. */
export function detectPlatform(url: string): string | null {
  let host: string;
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    return null;
  }
  host = host.replace(/^www\./, "");

  for (const known in HOST_PLATFORM) {
    if (host === known || host.endsWith(`.${known}`)) return HOST_PLATFORM[known];
  }
  return null;
}

/** Platform id -> the name people know it by. */
const PLATFORM_NAME: Record<string, string> = {
  github: "GitHub",
  x: "X",
  instagram: "Instagram",
  youtube: "YouTube",
  tiktok: "TikTok",
  facebook: "Facebook",
  twitch: "Twitch",
  discord: "Discord",
  spotify: "Spotify",
  threads: "Threads",
  whatsapp: "WhatsApp",
  telegram: "Telegram",
  soundcloud: "SoundCloud",
  dribbble: "Dribbble",
  behance: "Behance",
  medium: "Medium",
  substack: "Substack",
};

/** What to call a social link where only its icon shows: the platform's name, or else its host. */
export function socialLabel(url: string): string {
  let host: string;
  try {
    host = new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "Link";
  }
  return platformName(host) ?? host;
}

/** The readable name of the platform a host belongs to, or null when it isn't a known one. */
export function platformName(host: string): string | null {
  const platform = detectPlatform(`https://${host}`);
  return platform ? PLATFORM_NAME[platform] : null;
}
