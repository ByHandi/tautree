import { SocialIcon } from "@/components/social-icon";
import Icon from "@/components/ui/icon";
import type { LinkKind } from "@/lib/links";
import { detectPlatform } from "@/lib/social";

type LinkIconProps = {
  link: { type: LinkKind; url: string | null };
  className?: string;
};

/** The icon for a link in the dashboard: its platform's, or one for its type. Decorative. */
export function LinkIcon({ link: { type, url }, className }: LinkIconProps) {
  if (type === "HEADER") return <Icon name="heading" className={className} aria-hidden />;
  if (type === "EMBED") return <Icon name="play" className={className} aria-hidden />;
  if (!url || !detectPlatform(url)) return <Icon name="link" className={className} aria-hidden />;
  return (
    <span aria-hidden className="contents">
      <SocialIcon url={url} className={className} />
    </span>
  );
}
