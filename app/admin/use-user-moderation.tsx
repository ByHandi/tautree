"use client";

import { useRouter } from "next/navigation";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import { deleteUser, setSuspended } from "./actions";

import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useWakePending } from "@/hooks/use-wake-pending";
import { formatCount } from "@/lib/format";

export type ModeratedUser = {
  id: string;
  username: string | null;
  email: string;
  suspended: boolean;
  linkCount: number;
};

/** Suspending and deleting accounts, shared by the user list and a user's own page. */
export function useUserModeration({ afterDelete }: { afterDelete?: string } = {}) {
  const router = useRouter();
  const [deleting, setDeleting] = useState<ModeratedUser | null>(null);
  const [suspendingId, setSuspendingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  useWakePending(isPending);

  function toggleSuspended(user: ModeratedUser) {
    setSuspendingId(user.id);
    startTransition(async () => {
      const res = await setSuspended(user.id, !user.suspended);
      if (res.error) toast.error(res.error);
      else toast.success(user.suspended ? "Account unsuspended." : "Account suspended.");
    });
  }

  function handleDelete(user: ModeratedUser) {
    startTransition(async () => {
      const res = await deleteUser(user.id);
      if (res.error) {
        toast.error(res.error);
        return;
      }
      toast.success("User deleted.");
      setDeleting(null);
      if (afterDelete) router.replace(afterDelete);
    });
  }

  const dialog = (
    <ConfirmDialog
      item={deleting}
      onClose={() => setDeleting(null)}
      onConfirm={handleDelete}
      isPending={isPending}
      describe={(user) => ({
        title: `Delete ${user.username ? `@${user.username}` : user.email}?`,
        description: `The account${user.linkCount > 0 ? `, its ${formatCount(user.linkCount, "link")},` : ""} and all its analytics will be permanently deleted. This can’t be undone.`,
        confirmLabel: "Delete user",
      })}
    />
  );

  return {
    toggleSuspended,
    askToDelete: setDeleting,
    isSuspending: (user: ModeratedUser) => isPending && suspendingId === user.id && !deleting,
    dialog,
  };
}
