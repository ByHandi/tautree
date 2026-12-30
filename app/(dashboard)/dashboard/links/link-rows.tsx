"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useSyncExternalStore } from "react";

import { LinkIcon } from "@/components/link-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Icon from "@/components/ui/icon";
import { Switch } from "@/components/ui/switch";
import { formatCount } from "@/lib/format";
import { type LinkKind, displayUrl } from "@/lib/links";
import { cn } from "@/lib/utils";

export type LinkItem = {
  id: string;
  type: LinkKind;
  title: string;
  url: string | null;
  thumbnail: string | null;
  featured: boolean;
  isActive: boolean;
  clicks: number;
  startsAt: string | null;
  endsAt: string | null;
};

type RowProps = {
  link: LinkItem;
  isPending: boolean;
  onToggle: (link: LinkItem, next: boolean) => void;
  onEdit: (link: LinkItem) => void;
  onDelete: (link: LinkItem) => void;
};

/**
 * Why a scheduled link isn't currently shown publicly. `null` = either live now
 * or simply toggled off (no schedule reason to surface). Mirrors `isLinkLive`.
 */
function scheduleStatus(link: LinkItem, now: number): "scheduled" | "expired" | null {
  if (link.endsAt && now >= Date.parse(link.endsAt)) return "expired";
  if (link.startsAt && now < Date.parse(link.startsAt)) return "scheduled";
  return null;
}

/** "goes live Jan 12, 09:00" in the user's time zone, which only the browser knows. */
function GoesLive({ at, prefix = "" }: { at: string; prefix?: string }) {
  const text = useSyncExternalStore(
    () => () => {},
    () => {
      const date = new Date(at);
      const day = date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: date.getFullYear() === new Date().getFullYear() ? undefined : "numeric",
      });
      const time = date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
      return `${prefix}goes live ${day}, ${time}`;
    },
    () => "",
  );
  return <>{text}</>;
}

/** Make a row draggable. The branch lines stay where they are, only the row itself moves. */
function useRow(link: LinkItem) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: link.id,
  });

  return {
    isDragging,
    rowProps: {
      ref: setNodeRef,
      style: { transform: CSS.Translate.toString(transform), transition },
    },
    handle: (
      <button
        type="button"
        className="relative flex h-9 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded-sm text-muted-foreground outline-none after:absolute hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring active:cursor-grabbing pointer-coarse:after:-inset-x-2.5 pointer-coarse:after:-inset-y-1"
        {...attributes}
        {...listeners}
        aria-label={`Move “${link.title}”`}
      >
        <Icon name="grip-vertical" className="size-4.5" />
      </button>
    ),
  };
}

/** The switch, then edit and delete: as buttons when there's room, in a menu when there isn't. */
function RowControls({ link, isPending, onToggle, onEdit, onDelete }: RowProps) {
  return (
    <div className="flex shrink-0 items-center gap-1">
      <Switch
        checked={link.isActive}
        onCheckedChange={(next) => onToggle(link, next)}
        disabled={isPending}
        aria-label={
          link.type === "HEADER"
            ? `Show the header “${link.title}”. Doesn’t affect the links under it.`
            : `Show “${link.title}” on your page`
        }
      />
      <Button
        variant="ghost"
        size="icon"
        className="ml-2 hidden text-muted-foreground @lg:inline-flex"
        onClick={() => onEdit(link)}
        aria-label={`Edit “${link.title}”`}
      >
        <Icon name="pencil" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="hidden text-muted-foreground @lg:inline-flex"
        onClick={() => onDelete(link)}
        aria-label={`Delete “${link.title}”`}
      >
        <Icon name="trash-2" />
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground @lg:hidden"
            aria-label={`Actions for “${link.title}”`}
          >
            <Icon name="ellipsis" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onSelect={() => onEdit(link)}>
            <Icon name="pencil" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onSelect={() => onDelete(link)}>
            <Icon name="trash-2" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

/** A header, with the start of the branch its links hang from. */
export function HeaderRow({ linkCount, ...props }: RowProps & { linkCount: number }) {
  const { link } = props;
  const { rowProps, handle, isDragging } = useRow(link);

  return (
    <li className="relative pt-6 pl-7 first:pt-0">
      {/* Bottom-aligned, so both stay on the 44px row whatever the space above it. */}
      <span
        aria-hidden
        className="absolute bottom-[1.0625rem] left-1 size-2.5 rounded-full bg-brand"
      />
      {linkCount > 0 && (
        <span
          aria-hidden
          className="absolute bottom-0 left-2 h-[1.0625rem] border-l-2 border-input"
        />
      )}
      <div
        {...rowProps}
        className={cn(
          // The clear border keeps the controls in line with the ones on the cards below.
          "flex h-11 items-center gap-2 rounded-lg border border-transparent pr-1 pl-2 @lg:pr-2",
          isDragging && "relative z-10 bg-card shadow-md",
        )}
      >
        {handle}
        <h2 className="truncate text-base font-semibold">{link.title}</h2>
        <span className="mr-auto shrink-0 text-small text-muted-foreground">
          {formatCount(linkCount, "link")}
        </span>
        <RowControls {...props} />
      </div>
    </li>
  );
}

/** The line from the header above, curving off to one link like the branches in the logo. */
function Branch({ isLast }: { isLast: boolean }) {
  return (
    <span aria-hidden>
      <span className="absolute top-0 left-2 h-[calc(50%+0.25rem)] w-5 rounded-bl-2xl border-b-2 border-l-2 border-input" />
      {!isLast && <span className="absolute inset-y-0 left-2 border-l-2 border-input" />}
    </span>
  );
}

function StatusBadges({ link }: { link: LinkItem }) {
  const status = scheduleStatus(link, Date.now());

  return (
    <>
      {link.featured && <Badge tone="brand">Featured</Badge>}
      {link.type === "EMBED" && <Badge>Embed</Badge>}
      {status === "scheduled" && <Badge tone="warning">Scheduled</Badge>}
      {status === "expired" && <Badge>Expired</Badge>}
    </>
  );
}

/** A link or embed. `branch` is its place under a header, or null when it has none. */
export function LinkRow({ branch, ...props }: RowProps & { branch: "middle" | "last" | null }) {
  const { link } = props;
  const { rowProps, handle, isDragging } = useRow(link);
  const goesLiveAt = scheduleStatus(link, Date.now()) === "scheduled" ? link.startsAt : null;

  return (
    <li className={cn("relative pt-2 first:pt-0", branch && "pl-7")}>
      {branch && <Branch isLast={branch === "last"} />}
      <div
        {...rowProps}
        className={cn(
          "relative flex min-h-16 items-center gap-2 rounded-lg border bg-card py-2 pr-1 pl-2 @lg:gap-3 @lg:pr-2",
          isDragging && "z-10 shadow-md",
        )}
      >
        {handle}
        <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted @lg:size-10">
          {link.thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={link.thumbnail} alt="" className="size-full object-cover" />
          ) : (
            <LinkIcon link={link} className="size-4.5" />
          )}
        </span>

        {/* The badges follow the title, or get their own line when the row is narrow. */}
        <div className="grid min-w-0 flex-1 items-center gap-x-2 @lg:grid-cols-[minmax(0,auto)_1fr]">
          <span className="truncate text-sm font-medium">{link.title}</span>
          <span className="row-start-3 flex flex-wrap items-center gap-x-1.5 gap-y-1 not-empty:max-@lg:pt-1 @lg:col-start-2 @lg:row-start-1">
            <StatusBadges link={link} />
            {goesLiveAt && (
              <span className="text-small text-muted-foreground @lg:hidden">
                <GoesLive at={goesLiveAt} />
              </span>
            )}
          </span>
          <span className="row-start-2 truncate text-small text-muted-foreground @lg:col-span-2">
            {displayUrl(link.url ?? "")}
            {goesLiveAt && (
              <span className="hidden @lg:inline">
                <GoesLive at={goesLiveAt} prefix=", " />
              </span>
            )}
          </span>
        </div>

        {link.type === "LINK" && (
          <span className="hidden shrink-0 items-center gap-1.5 text-small text-muted-foreground tabular-nums @lg:flex">
            <Icon name="mouse-pointer-click" className="size-4" aria-hidden />
            {link.clicks.toLocaleString("en-US")}
            <span className="sr-only">{link.clicks === 1 ? "click" : "clicks"}</span>
          </span>
        )}
        <RowControls {...props} />
      </div>
    </li>
  );
}
