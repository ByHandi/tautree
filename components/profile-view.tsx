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
import { groupLinks, splitFeatured } from "@/lib/links";
import type { PublicProfile } from "@/lib/public-profile";
import { socialLabel } from "@/lib/social";
import { type Theme, getTheme } from "@/lib/themes";
import { cn } from "@/lib/utils";

type ProfileLink = PublicProfile["links"][number];

/** The page's own focus ring: the app's green doesn't show up on every theme. */
const FOCUS_RING =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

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
  borderRadius: ButtonAppearance["embedRadius"];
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
        "group flex items-center gap-3 font-medium transition-[translate,box-shadow] hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        FOCUS_RING,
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
      <span className="min-w-0 flex-1 text-center text-balance wrap-anywhere">{link.title}</span>
      <Icon
        name="arrow-up-right"
        className={cn(
          "shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none",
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
      className={cn(
        "mt-1 flex h-11 items-center gap-2 rounded-full border px-5 text-sm font-medium transition-opacity hover:opacity-70",
        FOCUS_RING,
      )}
      style={{ color: theme.text, borderColor: theme.muted }}
    >
      <Icon name="user-round-plus" className="size-4.5" />
      Save contact
    </a>
  );
}

/** Stands in for a player in the preview, so opening the dashboard doesn't load YouTube or Spotify. */
export function EmbedPlaceholder({
  embed,
  title,
  theme,
  borderRadius,
}: {
  embed: Embed;
  title: string;
  theme: Theme;
  borderRadius: ButtonAppearance["embedRadius"];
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
    <header className="flex w-full flex-col items-center gap-3 text-center">
      <span
        className="flex size-24 items-center justify-center overflow-hidden rounded-full border text-3xl font-semibold"
        style={{ background: theme.card, color: theme.cardText, borderColor: theme.cardBorder }}
      >
        {avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatar} alt={displayName} className="size-full object-cover" />
        ) : (
          initial
        )}
      </span>

      <div className="flex max-w-full flex-col gap-1.5">
        <h1 className="text-2xl font-semibold tracking-tight text-balance wrap-anywhere">
          {displayName}
        </h1>
        {profile.bio && (
          <p className="text-pretty wrap-anywhere" style={{ color: theme.muted }}>
            {profile.bio}
          </p>
        )}
      </div>

      {profile.socials.length > 0 && (
        <ul aria-label="Social links" className="flex flex-wrap items-center justify-center">
          {profile.socials.map((s) => (
            <li key={s.id}>
              <a
                href={isPreview ? undefined : s.url}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={socialLabel(s.url)}
                className={cn(
                  "flex size-11 items-center justify-center rounded-full transition-opacity hover:opacity-70",
                  FOCUS_RING,
                )}
                style={{ color: theme.text }}
              >
                <SocialIcon url={s.url} className="size-5.5" />
              </a>
            </li>
          ))}
        </ul>
      )}

      {profile.contactEnabled && profile.username && (
        <SaveContactButton username={profile.username} theme={theme} isPreview={isPreview} />
      )}
    </header>
  );
}

/** A link button or an embed, in the page's style. */
function PageItem({
  link,
  hero = false,
  theme,
  btn,
  isPreview,
}: {
  link: ProfileLink;
  hero?: boolean;
  theme: Theme;
  btn: ButtonAppearance;
  isPreview: boolean;
}) {
  const embed = link.type === "EMBED" ? getEmbed(link.url ?? "") : null;
  // A plain link, or an embed that can't be played here.
  if (!embed) return <LinkButton link={link} hero={hero} btn={btn} isPreview={isPreview} />;

  const props = { embed, title: link.title, borderRadius: btn.embedRadius };
  if (isPreview) return <EmbedPlaceholder theme={theme} {...props} />;
  return <EmbedFrame borderColor={theme.cardBorder} {...props} />;
}

/**
 * The public page itself, without its side effects: the page adds the view tracker and share
 * button as `children`. The theme fills the whole window, the content a centered column. With `isPreview` nothing in it can be followed, tracked, or downloaded.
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
  const itemProps = { theme, btn, isPreview };

  const Root = isPreview ? "div" : "main";
  const footerClass = "flex items-center gap-1.5 text-small";
  const footer = (
    <>
      <span aria-hidden className="contents">
        <Logo className="size-4" />
      </span>
      Made with Tautree
    </>
  );

  return (
    <Root
      className={cn("flex w-full flex-col", isPreview ? "flex-1" : "min-h-dvh")}
      style={
        {
          background: theme.page,
          color: theme.text,
          fontFamily: fontStack(parseFont(profile.font)),
          "--ring": theme.text,
        } as React.CSSProperties
      }
    >
      <div className="relative mx-auto flex w-full max-w-lg flex-1 flex-col items-center gap-8 px-5 pt-16 pb-8">
        {children}
        <ProfileHeader profile={profile} theme={theme} isPreview={isPreview} />

        {profile.links.length > 0 ? (
          <nav aria-label="Links" className="flex w-full flex-col gap-8">
            {heroes.length > 0 && (
              <div className="flex flex-col gap-3">
                {heroes.map((link) => (
                  <PageItem key={link.id} link={link} hero {...itemProps} />
                ))}
              </div>
            )}
            {groupLinks(rest).map(({ header, links }) => (
              <div key={header?.id ?? "ungrouped"} className="flex flex-col gap-3">
                {header && (
                  <h2 className="px-1 text-center text-base font-semibold text-balance wrap-anywhere">
                    {header.title}
                  </h2>
                )}
                {links.map((link) => (
                  <PageItem key={link.id} link={link} {...itemProps} />
                ))}
              </div>
            ))}
          </nav>
        ) : (
          <p style={{ color: theme.muted }}>No links yet.</p>
        )}

        <footer className="mt-auto pt-4" style={{ color: theme.muted }}>
          {isPreview ? (
            <span className={footerClass}>{footer}</span>
          ) : (
            <Link
              href="/"
              className={cn(
                footerClass,
                "min-h-11 rounded-md px-2 underline-offset-4 hover:underline",
                FOCUS_RING,
              )}
            >
              {footer}
            </Link>
          )}
        </footer>
      </div>
    </Root>
  );
}
