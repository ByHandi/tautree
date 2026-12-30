import Link from "next/link";

import { Logo } from "@/components/logo";
import { SocialIcon } from "@/components/social-icon";
import Icon from "@/components/ui/icon";
import {
  type ButtonAppearance,
  linkButtonAppearance,
  parseButtonFill,
  parseButtonShape,
} from "@/lib/button-style";
import { type Embed, getEmbed } from "@/lib/embed";
import { fontStack, parseFont } from "@/lib/fonts";
import { splitFeatured } from "@/lib/links";
import type { PublicProfile } from "@/lib/public-profile";
import { type Theme, getTheme } from "@/lib/themes";
import { cn } from "@/lib/utils";

type ProfileLink = PublicProfile["links"][number];

/** Inline YouTube (16:9 card) or Spotify (provider-sized) player. */
function EmbedFrame({
  embed,
  title,
  borderColor,
  borderRadius,
}: {
  embed: Embed;
  title: string;
  borderColor: string;
  borderRadius: ButtonAppearance["borderRadius"];
}) {
  if (embed.provider === "youtube") {
    return (
      <div
        className="aspect-video w-full overflow-hidden border shadow-xs"
        style={{ borderColor, borderRadius }}
      >
        <iframe
          src={embed.src}
          title={title}
          className="size-full"
          loading="lazy"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
    );
  }
  return (
    <iframe
      src={embed.src}
      title={title}
      height={embed.height}
      className="w-full"
      style={{ borderRadius }}
      loading="lazy"
      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
    />
  );
}

/**
 * Clickable link button (tracked through `/api/r/[id]`). Heroes (featured) get
 * extra padding and a larger label/icon.
 */
function LinkButton({
  link,
  hero,
  btn,
  isPreview,
}: {
  link: ProfileLink;
  hero: boolean;
  btn: ButtonAppearance;
  isPreview: boolean;
}) {
  return (
    <a
      href={isPreview ? undefined : `/api/r/${link.id}`}
      className={cn(
        "group flex items-center gap-3 font-medium transition-all hover:-translate-y-0.5",
        hero ? "px-6 py-5 text-lg" : "px-5 py-4",
        btn.shadow && "shadow-xs hover:shadow-md",
      )}
      style={{
        background: btn.background,
        color: btn.color,
        borderColor: btn.borderColor,
        borderWidth: btn.borderWidth,
        borderStyle: "solid",
        borderRadius: btn.borderRadius,
      }}
    >
      {link.thumbnail ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={link.thumbnail}
          alt=""
          className={cn("shrink-0 rounded-md object-cover", hero ? "size-8" : "size-6")}
        />
      ) : (
        <SocialIcon url={link.url ?? ""} className={cn("shrink-0", hero ? "size-6" : "size-5")} />
      )}
      <span className="min-w-0 flex-1 truncate text-center">{link.title}</span>
      <Icon
        name="arrow-up-right"
        className={cn(
          "shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5",
          hero ? "size-5" : "size-4",
        )}
      />
    </a>
  );
}

/** Downloads the owner's vCard from `/api/vcard/[username]` (opt-in). */
function SaveContactButton({
  username,
  theme,
  isPreview,
}: {
  username: string;
  theme: Theme;
  isPreview: boolean;
}) {
  return (
    <a
      href={isPreview ? undefined : `/api/vcard/${username}`}
      download={isPreview ? undefined : `${username}.vcf`}
      className="flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-opacity hover:opacity-70"
      style={{ color: theme.text, borderColor: theme.cardBorder }}
    >
      <Icon name="user-round-plus" className="size-3.5" />
      Save contact
    </a>
  );
}

/** Stands in for a player in the preview, so opening the dashboard doesn't load YouTube or Spotify. */
function EmbedPlaceholder({
  embed,
  title,
  theme,
  borderRadius,
}: {
  embed: Embed;
  title: string;
  theme: Theme;
  borderRadius: ButtonAppearance["borderRadius"];
}) {
  const isVideo = embed.provider === "youtube";

  return (
    <div
      className={cn(
        "flex w-full flex-col items-center justify-center gap-2 border px-4 text-center text-sm font-medium",
        isVideo && "aspect-video",
      )}
      style={{
        height: isVideo ? undefined : embed.height,
        background: theme.card,
        color: theme.cardText,
        borderColor: theme.cardBorder,
        borderRadius,
      }}
    >
      <Icon name={isVideo ? "play" : "music"} className="size-6" />
      <span className="line-clamp-2">{title}</span>
    </div>
  );
}

/** Avatar, name, bio, social icons, and the optional "Save contact" button. */
function ProfileHeader({
  profile,
  theme,
  isPreview,
}: {
  profile: PublicProfile;
  theme: Theme;
  isPreview: boolean;
}) {
  const displayName = profile.name ?? `@${profile.username}`;
  const initial = (profile.name ?? profile.username ?? "?").charAt(0).toUpperCase();
  const avatar = profile.avatarUrl ?? profile.image;

  return (
    <header className="flex flex-col items-center gap-3 text-center">
      <span
        className="flex size-24 items-center justify-center overflow-hidden rounded-full text-2xl font-semibold"
        style={{ background: theme.card, color: theme.cardText }}
      >
        {avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatar} alt={displayName} className="size-full object-cover" />
        ) : (
          initial
        )}
      </span>

      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold tracking-tight">{displayName}</h1>
        {profile.bio && (
          <p className="text-pretty text-sm" style={{ color: theme.muted }}>
            {profile.bio}
          </p>
        )}
      </div>

      {profile.socials.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
          {profile.socials.map((s) => (
            <a
              key={s.id}
              href={isPreview ? undefined : s.url}
              target="_blank"
              rel="noreferrer noopener"
              className="transition-opacity hover:opacity-70"
              style={{ color: theme.text }}
            >
              <SocialIcon url={s.url} className="size-5" />
            </a>
          ))}
        </div>
      )}

      {profile.contactEnabled && profile.username && (
        <SaveContactButton username={profile.username} theme={theme} isPreview={isPreview} />
      )}
    </header>
  );
}

/**
 * The public page itself, without its side effects: the page adds the view tracker and share
 * button as `children`. With `isPreview` nothing in it can be followed, tracked, or downloaded.
 */
export function ProfileView({
  profile,
  isPreview = false,
  children,
}: {
  profile: PublicProfile;
  isPreview?: boolean;
  children?: React.ReactNode;
}) {
  const theme = getTheme(profile.theme, profile.customTheme);
  const btn = linkButtonAppearance(
    theme,
    parseButtonShape(profile.buttonShape),
    parseButtonFill(profile.buttonFill),
  );
  const { heroes, rest } = splitFeatured(profile.links);

  function renderItem(link: ProfileLink, hero = false) {
    if (link.type === "HEADER") {
      return (
        <h2
          key={link.id}
          className="px-1 pt-4 text-center text-xs font-semibold uppercase tracking-widest first:pt-0"
          style={{ color: theme.muted }}
        >
          {link.title}
        </h2>
      );
    }

    const embed = link.type === "EMBED" ? getEmbed(link.url ?? "") : null;
    if (embed && isPreview) {
      return (
        <EmbedPlaceholder
          key={link.id}
          embed={embed}
          title={link.title}
          theme={theme}
          borderRadius={btn.borderRadius}
        />
      );
    }
    if (embed) {
      return (
        <EmbedFrame
          key={link.id}
          embed={embed}
          title={link.title}
          borderColor={theme.cardBorder}
          borderRadius={btn.borderRadius}
        />
      );
    }

    // LINK (and any embed that failed to resolve) → a clickable button.
    return <LinkButton key={link.id} link={link} hero={hero} btn={btn} isPreview={isPreview} />;
  }

  const Root = isPreview ? "div" : "main";
  const footer = (
    <>
      <Logo className="size-3.5" />
      Made with Tautree
    </>
  );

  return (
    <Root
      className={cn(
        "relative mx-auto flex w-full max-w-lg flex-col items-center gap-6 px-5 py-16",
        isPreview ? "flex-1" : "min-h-dvh",
      )}
      style={{
        background: theme.page,
        color: theme.text,
        fontFamily: fontStack(parseFont(profile.font)),
      }}
    >
      {children}
      <ProfileHeader profile={profile} theme={theme} isPreview={isPreview} />

      {heroes.length > 0 && (
        <div className="flex w-full flex-col gap-3">{heroes.map((l) => renderItem(l, true))}</div>
      )}

      {rest.length > 0 ? (
        <nav className="flex w-full flex-col gap-3">{rest.map((l) => renderItem(l))}</nav>
      ) : (
        heroes.length === 0 && (
          <p className="text-sm" style={{ color: theme.muted }}>
            No links yet.
          </p>
        )
      )}

      <footer className="mt-auto pt-8">
        {isPreview ? (
          <span className="flex items-center gap-1.5 text-xs" style={{ color: theme.muted }}>
            {footer}
          </span>
        ) : (
          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs transition-opacity hover:opacity-80"
            style={{ color: theme.muted }}
          >
            {footer}
          </Link>
        )}
      </footer>
    </Root>
  );
}
