"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import { deleteLinkAsAdmin } from "../../actions";

import { LinkIcon } from "@/components/link-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import Icon from "@/components/ui/icon";
import { useWakePending } from "@/hooks/use-wake-pending";
import { formatCount } from "@/lib/format";
import { type LinkKind, describeLinkDeletion } from "@/lib/links";

type AdminLink = {
  id: string;
  type: LinkKind;
  title: string;
  url: string | null;
  isActive: boolean;
  clicks: number;
};

export function AdminUserLinks({ links }: { links: AdminLink[] }) {
  const [deleting, setDeleting] = useState<AdminLink | null>(null);
  const [isPending, startTransition] = useTransition();
  useWakePending(isPending);

  function handleDelete(link: AdminLink) {
    startTransition(async () => {
      const res = await deleteLinkAsAdmin(link.id);
      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success("Link deleted.");
        setDeleting(null);
      }
    });
  }

  return (
    <section className="overflow-hidden rounded-lg border bg-card">
      <div className="flex items-baseline gap-2 p-4 md:px-5">
        <h2 className="text-base font-semibold">Links</h2>
        <span className="text-small text-muted-foreground">
          {formatCount(links.length, "link")}
        </span>
      </div>

      {links.length > 0 && (
        <ul>
          {links.map((link) => (
            <li key={link.id} className="flex items-center gap-3 border-t py-2.5 pr-2 pl-4 md:pl-5">
              <LinkIcon link={link} className="size-4.5 shrink-0 text-muted-foreground" />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="flex min-w-0 items-center gap-2">
                  <span className="truncate text-sm font-medium">{link.title}</span>
                  {!link.isActive && <Badge>Inactive</Badge>}
                </span>
                <span className="truncate text-small text-muted-foreground">
                  {link.type === "HEADER" ? "Header" : link.url}
                </span>
              </div>
              {link.type === "LINK" && (
                <span className="shrink-0 text-small text-muted-foreground tabular-nums">
                  {formatCount(link.clicks, "click")}
                </span>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setDeleting(link)}
                aria-label={`Delete ${link.title}`}
              >
                <Icon name="trash-2" className="text-muted-foreground" />
              </Button>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        item={deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        isPending={isPending}
        describe={(link) => describeLinkDeletion(link, "the user’s page")}
      />
    </section>
  );
}
