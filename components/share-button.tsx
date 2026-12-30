"use client";

import { Button } from "@/components/ui/button";
import Icon from "@/components/ui/icon";
import {
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
  ResponsiveDialogTrigger,
} from "@/components/ui/responsive-dialog";
import { useSharePage } from "@/hooks/use-share-page";

/**
 * Share a public page, opened by the button passed as `children`: a bottom sheet on phones, a dialog
 * on desktop. Lets people copy the link, use the native share sheet (mobile), or scan the QR. The QR is fetched
 * from `/api/qr/<username>` only when the dialog opens, so it never weighs down
 * the initial page load.
 */
export function ShareDialog({
  url,
  username,
  children,
}: {
  url: string;
  username: string;
  children: React.ReactNode;
}) {
  const { copied, copy, share } = useSharePage({ url, username, inline: true });

  return (
    <ResponsiveDialog>
      <ResponsiveDialogTrigger asChild>{children}</ResponsiveDialogTrigger>

      <ResponsiveDialogContent className="md:max-w-sm">
        <ResponsiveDialogHeader>
          <ResponsiveDialogTitle>Share this page</ResponsiveDialogTitle>
          <ResponsiveDialogDescription>
            Scan the code, or send the link to someone.
          </ResponsiveDialogDescription>
        </ResponsiveDialogHeader>

        <ResponsiveDialogBody className="items-center">
          <span className="rounded-lg border bg-white p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/api/qr/${encodeURIComponent(username)}`}
              alt={`QR code for ${url}`}
              width={512}
              height={512}
              className="size-60"
            />
          </span>
          <p className="max-w-full text-center font-medium wrap-anywhere">
            {url.replace(/^https?:\/\//, "")}
          </p>
        </ResponsiveDialogBody>

        <ResponsiveDialogFooter className="md:grid md:auto-cols-fr md:grid-flow-col">
          <Button type="button" variant="outline" onClick={copy}>
            <Icon name={copied ? "check" : "copy"} />
            {copied ? "Link copied" : "Copy link"}
          </Button>
          <Button type="button" onClick={share}>
            <Icon name="share-2" />
            Share
          </Button>
        </ResponsiveDialogFooter>
        <span role="status" className="sr-only">
          {copied && "Link copied"}
        </span>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}

/** The round share button in the corner of a public page. */
export function ShareButton({
  url,
  username,
  color,
}: {
  url: string;
  username: string;
  color: string;
}) {
  return (
    <ShareDialog url={url} username={username}>
      <button
        type="button"
        aria-label="Share this page"
        className="absolute top-3 right-3 flex size-11 items-center justify-center rounded-full transition-opacity outline-none [&_svg]:pointer-events-none hover:opacity-70 focus-visible:outline-2 focus-visible:outline-ring"
        style={{ color }}
      >
        <Icon name="share-2" className="size-5" />
      </button>
    </ShareDialog>
  );
}
