"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

/** How long `copied` stays true. */
const COPIED_MS = 2000;

/**
 * Copy a public page's address, or hand it to the phone's share sheet where there is one. With
 * `inline`, the caller shows `copied` itself instead of a notification, which would cover the
 * buttons of a bottom sheet.
 */
export function useSharePage({
  url,
  username,
  inline = false,
}: {
  url: string;
  username: string;
  inline?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), COPIED_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      if (!inline) toast.success("Link copied");
    } catch {
      toast.error("Couldn't copy the link");
    }
  }

  async function share() {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: `@${username}`, url });
      } catch {
        // user dismissed the share sheet — ignore
      }
    } else {
      void copy();
    }
  }

  return { copied, copy, share };
}
