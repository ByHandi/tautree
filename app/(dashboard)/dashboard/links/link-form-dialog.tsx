"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { type LinkFormState, createLink, updateLink } from "./actions";

import { Button } from "@/components/ui/button";
import Icon from "@/components/ui/icon";
import InputCheckbox from "@/components/ui/input-checkbox";
import InputText from "@/components/ui/input-text";
import {
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
} from "@/components/ui/responsive-dialog";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Spinner } from "@/components/ui/spinner";
import { useWakePending } from "@/hooks/use-wake-pending";
import { type LinkKind, THUMBNAIL_MAX_CHARS, TITLE_MAX } from "@/lib/links";

type EditableLink = {
  id: string;
  title: string;
  url: string | null;
  type: LinkKind;
  thumbnail: string | null;
  featured: boolean;
  startsAt: string | null;
  endsAt: string | null;
};

/** Longest edge (px) of a stored thumbnail — keeps the data URI small. */
const THUMBNAIL_MAX_DIM = 128;

/**
 * Read an image file, downscale it to a small square-ish thumbnail on a canvas,
 * and return a compressed data URI. Done client-side so no upload/storage infra
 * is needed — the server only validates + stores the resulting string.
 */
async function fileToThumbnail(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("read failed"));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("decode failed"));
    image.src = dataUrl;
  });

  const scale = Math.min(1, THUMBNAIL_MAX_DIM / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no canvas context");
  ctx.drawImage(img, 0, 0, width, height);
  // WebP where supported; browsers fall back to PNG (both are server-accepted).
  return canvas.toDataURL("image/webp", 0.85);
}

/** ISO string → `datetime-local` value (local wall-clock, minute precision). */
function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const offsetMs = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

/** `datetime-local` value (local wall-clock) → ISO-8601 with offset, or "". */
function toIso(local: string): string {
  if (!local) return "";
  const date = new Date(local);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}

/** Initial field values: the link being edited, or blanks for a new link. */
function formDefaults(link: EditableLink | null) {
  return {
    title: link?.title ?? "",
    url: link?.url ?? "",
    thumbnail: link?.thumbnail ?? null,
    featured: link?.featured ?? false,
  };
}

/** Per-kind dialog copy. */
const KIND_COPY: Record<
  LinkKind,
  { noun: string; label: string; description: string; titleLabel: string; titlePlaceholder: string }
> = {
  LINK: {
    noun: "link",
    label: "Link",
    description: "Add a new link to your public page.",
    titleLabel: "Title",
    titlePlaceholder: "Instagram",
  },
  HEADER: {
    noun: "header",
    label: "Header",
    description: "A section label to group the links on your public page.",
    titleLabel: "Heading",
    titlePlaceholder: "My socials",
  },
  EMBED: {
    noun: "embed",
    label: "Embed",
    description: "Embed a YouTube video or Spotify track/playlist inline.",
    titleLabel: "Title",
    titlePlaceholder: "My latest video",
  },
};

const KIND_OPTIONS = [
  { value: "LINK", label: KIND_COPY.LINK.label, icon: "link" },
  { value: "HEADER", label: KIND_COPY.HEADER.label, icon: "heading" },
  { value: "EMBED", label: KIND_COPY.EMBED.label, icon: "play" },
] as const;

/** Destination URL; embeds get provider-specific hints. */
function UrlField({
  isEmbed,
  value,
  onChange,
}: {
  isEmbed: boolean;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <InputText
      name="url"
      label="URL"
      placeholder={isEmbed ? "https://youtube.com/watch?v=…" : "https://instagram.com/username"}
      description={
        isEmbed ? "Paste a YouTube video or Spotify track/album/playlist link." : undefined
      }
      value={value}
      onChange={(e) => onChange(e.target.value)}
      required
      inputMode="url"
      autoComplete="off"
      autoCapitalize="off"
      spellCheck={false}
    />
  );
}

/**
 * Optional custom icon: preview, upload/replace/remove, and the hidden field the
 * server action reads. State and the file handler live in the dialog.
 */
function ThumbnailPicker({
  thumbnail,
  busy,
  inputRef,
  onPickFile,
  onRemove,
}: {
  thumbnail: string | null;
  busy: boolean;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onPickFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium">
        Icon <span className="font-normal text-muted-foreground">(optional)</span>
      </span>
      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted">
          {thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={thumbnail} alt="" className="size-full object-cover" />
          ) : (
            <Icon name="image" className="size-5 text-muted-foreground" />
          )}
        </span>
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
        >
          {busy && <Spinner />}
          {thumbnail ? "Replace" : "Upload"}
        </Button>
        {thumbnail && (
          <Button type="button" variant="ghost" onClick={onRemove} disabled={busy}>
            Remove
          </Button>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={onPickFile}
        />
      </div>
      <p className="text-small text-muted-foreground">Replaces the automatic one.</p>
      <input type="hidden" name="thumbnail" value={thumbnail ?? ""} />
    </div>
  );
}

/**
 * Schedule inputs are local wall-clock; the hidden fields carry the
 * timezone-safe ISO value that the server action actually reads.
 */
function ScheduleFields({
  startsLocal,
  endsLocal,
  onStartsChange,
  onEndsChange,
}: {
  startsLocal: string;
  endsLocal: string;
  onStartsChange: (value: string) => void;
  onEndsChange: (value: string) => void;
}) {
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <div className="grid gap-3 sm:grid-cols-2">
          <InputText
            type="datetime-local"
            label="Starts"
            value={startsLocal}
            onChange={(e) => onStartsChange(e.target.value)}
          />
          <InputText
            type="datetime-local"
            label="Ends"
            value={endsLocal}
            onChange={(e) => onEndsChange(e.target.value)}
          />
        </div>
        <p className="text-small text-muted-foreground">
          Leave blank to show it right away, with no end date.
        </p>
      </div>
      <input type="hidden" name="startsAt" value={toIso(startsLocal)} />
      <input type="hidden" name="endsAt" value={toIso(endsLocal)} />
    </>
  );
}

/**
 * Create/edit dialog. The parent mounts this fresh per open (via `key`) so the
 * `useActionState` state resets cleanly between create and edit sessions.
 */
export function LinkFormDialog({
  link,
  initialKind,
  onClose,
}: {
  link: EditableLink | null;
  /** The type that's selected at first. */
  initialKind: LinkKind;
  onClose: () => void;
}) {
  const isEdit = link !== null;
  const defaults = formDefaults(link);
  const [state, formAction, isPending] = useActionState<LinkFormState, FormData>(
    isEdit ? updateLink : createLink,
    undefined,
  );
  useWakePending(isPending);

  const [kind, setKind] = useState<LinkKind>(initialKind);
  // Kept here, so switching the type and back doesn't lose them.
  const [url, setUrl] = useState(defaults.url);
  const [featured, setFeatured] = useState(defaults.featured);
  const isHeader = kind === "HEADER";
  const isLink = kind === "LINK";
  const copy = KIND_COPY[kind];

  const [thumbnail, setThumbnail] = useState<string | null>(defaults.thumbnail);
  const [thumbBusy, setThumbBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function onPickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // let the same file be re-picked after a remove
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }
    setThumbBusy(true);
    try {
      const data = await fileToThumbnail(file);
      if (data.length > THUMBNAIL_MAX_CHARS) {
        toast.error("That image is too detailed — try a simpler one.");
        return;
      }
      setThumbnail(data);
    } catch {
      toast.error("Couldn't process that image.");
    } finally {
      setThumbBusy(false);
    }
  }

  // Schedule inputs are local wall-clock; hidden fields carry the timezone-safe
  // ISO value that the server action actually reads.
  const [startsLocal, setStartsLocal] = useState(() => toLocalInput(link?.startsAt ?? null));
  const [endsLocal, setEndsLocal] = useState(() => toLocalInput(link?.endsAt ?? null));

  useEffect(() => {
    if (state?.ok) {
      toast.success(isEdit ? "Changes saved." : `${KIND_COPY[kind].label} added.`);
      onClose();
    }
  }, [state, isEdit, kind, onClose]);

  /** Submitting by hand, because React clears a form after its action, even when that failed. */
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(() => formAction(formData));
  }

  return (
    <ResponsiveDialog open onOpenChange={(open) => !open && onClose()}>
      <ResponsiveDialogContent>
        <ResponsiveDialogHeader>
          <ResponsiveDialogTitle>
            {isEdit ? "Edit" : "Add"} {copy.noun}
          </ResponsiveDialogTitle>
          <ResponsiveDialogDescription>{copy.description}</ResponsiveDialogDescription>
        </ResponsiveDialogHeader>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-col gap-5">
          {isEdit && <input type="hidden" name="id" value={link.id} />}
          <input type="hidden" name="type" value={kind} />

          <ResponsiveDialogBody>
            <SegmentedControl
              aria-label="Type"
              options={KIND_OPTIONS}
              value={kind}
              onChange={setKind}
            />

            <InputText
              name="title"
              label={copy.titleLabel}
              placeholder={copy.titlePlaceholder}
              defaultValue={defaults.title}
              required
              maxLength={TITLE_MAX}
              autoComplete="off"
            />

            {!isHeader && <UrlField isEmbed={kind === "EMBED"} value={url} onChange={setUrl} />}

            {isLink && (
              <ThumbnailPicker
                thumbnail={thumbnail}
                busy={thumbBusy}
                inputRef={fileInputRef}
                onPickFile={onPickFile}
                onRemove={() => setThumbnail(null)}
              />
            )}

            {isLink && (
              <InputCheckbox
                name="featured"
                label="Feature on my page"
                description="Pinned to the top as a larger card."
                checked={featured}
                onCheckedChange={(checked) => setFeatured(checked === true)}
              />
            )}

            <ScheduleFields
              startsLocal={startsLocal}
              endsLocal={endsLocal}
              onStartsChange={setStartsLocal}
              onEndsChange={setEndsLocal}
            />
          </ResponsiveDialogBody>

          {/* Outside the scrolling part, so it's seen wherever the form is scrolled to. */}
          {state?.error && (
            <p role="alert" className="text-sm text-destructive">
              {state.error}
            </p>
          )}

          <ResponsiveDialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || thumbBusy}>
              {isPending && <Spinner />}
              {isEdit ? "Save changes" : `Add ${copy.noun}`}
            </Button>
          </ResponsiveDialogFooter>
        </form>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
