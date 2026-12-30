import { cn } from "@/lib/utils";

type UserAvatarProps = {
  user: { name: string | null; username: string | null; image?: string | null };
  className?: string;
  onImageError?: () => void;
};

/** The user's picture, or their initial. Decorative: put the name next to it or label the button. */
export function UserAvatar({ user, className, onImageError }: UserAvatarProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent text-sm font-medium text-brand",
        className,
      )}
    >
      {user.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={user.image} alt="" className="size-full object-cover" onError={onImageError} />
      ) : (
        (user.name || user.username || "?").charAt(0).toUpperCase()
      )}
    </span>
  );
}
