"use client";

import { toast } from "sonner";

/** Copy a public page's address, or hand it to the phone's share sheet where there is one. */
export function useSharePage({ url, username }: { url: string; username: string }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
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

  return { copy, share };
}
