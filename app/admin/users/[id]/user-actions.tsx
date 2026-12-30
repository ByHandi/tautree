"use client";

import { type ModeratedUser, useUserModeration } from "../../use-user-moderation";

import { Button } from "@/components/ui/button";
import Icon from "@/components/ui/icon";
import { Spinner } from "@/components/ui/spinner";

/** The buttons at the top of a user's page. Both are off on an admin's own page. */
export function UserActions({ user, isSelf }: { user: ModeratedUser; isSelf: boolean }) {
  const moderation = useUserModeration({ afterDelete: "/admin" });
  const isSuspending = moderation.isSuspending(user);

  return (
    <>
      <Button
        variant="outline"
        disabled={isSelf || isSuspending}
        onClick={() => moderation.toggleSuspended(user)}
      >
        {isSuspending && <Spinner />}
        {user.suspended ? "Unsuspend" : "Suspend"}
      </Button>
      <Button variant="destructive" disabled={isSelf} onClick={() => moderation.askToDelete(user)}>
        <Icon name="trash-2" />
        Delete user
      </Button>
      {moderation.dialog}
    </>
  );
}
