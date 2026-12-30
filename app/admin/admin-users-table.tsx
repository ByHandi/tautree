"use client";

import Form from "next/form";
import Link from "next/link";

import { type ModeratedUser, useUserModeration } from "./use-user-moderation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Icon from "@/components/ui/icon";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { formatCount } from "@/lib/format";
import { cn } from "@/lib/utils";

export type AdminUserRow = ModeratedUser & {
  role: "USER" | "ADMIN";
  clicks: number;
  isSelf: boolean;
};

type RowProps = { user: AdminUserRow; moderation: ReturnType<typeof useUserModeration> };

const suspendLabel = (user: AdminUserRow) => (user.suspended ? "Unsuspend" : "Suspend");
const nameOf = (user: AdminUserRow) => (user.username ? `@${user.username}` : user.email);

function Identity({ user }: { user: AdminUserRow }) {
  return (
    <div className="flex min-w-0 flex-col">
      <span className="flex min-w-0 items-center gap-2">
        <Link
          href={`/admin/users/${user.id}`}
          className={cn(
            "truncate rounded-sm font-medium outline-none hover:underline focus-visible:outline-2 focus-visible:outline-ring",
            !user.username && "font-normal text-muted-foreground",
          )}
        >
          {user.username ? `@${user.username}` : "No username"}
        </Link>
        {user.role === "ADMIN" && <Badge>Admin</Badge>}
      </span>
      <span className="truncate text-small text-muted-foreground">{user.email}</span>
    </div>
  );
}

function StatusBadge({ suspended }: { suspended: boolean }) {
  return <Badge tone={suspended ? "danger" : "brand"}>{suspended ? "Suspended" : "Active"}</Badge>;
}

function TableRow({ user, moderation }: RowProps) {
  const isSuspending = moderation.isSuspending(user);

  return (
    <tr className="border-t">
      {/* `max-w-0` with a full width lets the long names truncate instead of widening the table. */}
      <td className="w-full max-w-0 py-3 pl-5">
        <Identity user={user} />
      </td>
      <td className="px-4 text-right tabular-nums">{user.linkCount.toLocaleString("en-US")}</td>
      <td className="px-4 text-right tabular-nums">{user.clicks.toLocaleString("en-US")}</td>
      <td className="px-4">
        <StatusBadge suspended={user.suspended} />
      </td>
      <td className="py-3 pr-4 pl-4">
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="outline"
            disabled={user.isSelf || isSuspending}
            onClick={() => moderation.toggleSuspended(user)}
            aria-label={`${suspendLabel(user)} ${nameOf(user)}`}
            title={user.isSelf ? "You can’t suspend your own account." : undefined}
          >
            {isSuspending && <Spinner />}
            {suspendLabel(user)}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            disabled={user.isSelf}
            onClick={() => moderation.askToDelete(user)}
            aria-label={`Delete ${nameOf(user)}`}
            title={user.isSelf ? "You can’t delete your own account." : undefined}
          >
            <Icon name="trash-2" className="text-muted-foreground" />
          </Button>
        </div>
      </td>
    </tr>
  );
}

function ListRow({ user, moderation }: RowProps) {
  return (
    <li className="flex items-center gap-2 border-t py-3 pr-2 pl-4 first:border-t-0">
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <Identity user={user} />
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-small text-muted-foreground">
          <StatusBadge suspended={user.suspended} />
          <span>{formatCount(user.linkCount, "link")}</span>
          <span>{formatCount(user.clicks, "click")}</span>
        </div>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="size-11"
            disabled={user.isSelf}
            aria-label={`Actions for ${nameOf(user)}`}
          >
            {moderation.isSuspending(user) ? <Spinner /> : <Icon name="ellipsis" />}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onSelect={() => moderation.toggleSuspended(user)}>
            <Icon name={user.suspended ? "circle-check" : "ban"} />
            {suspendLabel(user)}
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onSelect={() => moderation.askToDelete(user)}>
            <Icon name="trash-2" />
            Delete user
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </li>
  );
}

export function AdminUsersTable({ rows, query }: { rows: AdminUserRow[]; query: string }) {
  const moderation = useUserModeration();

  return (
    <div className="@container flex flex-col gap-4">
      <Form action="/admin" className="flex gap-2">
        <InputGroup className="flex-1">
          <InputGroupAddon>
            <Icon name="search" />
          </InputGroupAddon>
          <InputGroupInput
            // Follow the address bar, e.g. when going back from a search.
            key={query}
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Search username, email, or name"
            aria-label="Search users"
          />
        </InputGroup>
        <Button type="submit" variant="outline">
          Search
        </Button>
      </Form>

      {rows.length === 0 ? (
        <p className="rounded-lg border bg-card px-6 py-12 text-center text-body wrap-anywhere text-muted-foreground">
          {query ? `No users match “${query}”.` : "No users yet."}
        </p>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-lg border bg-card @2xl:block">
            <table className="w-full text-sm">
              <thead className="text-left text-small text-muted-foreground">
                <tr>
                  <th className="py-2.5 pl-5 font-normal">User</th>
                  <th className="px-4 text-right font-normal">Links</th>
                  <th className="px-4 text-right font-normal">Clicks</th>
                  <th className="px-4 font-normal">Status</th>
                  <th className="pr-5 pl-4 text-right font-normal">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((user) => (
                  <TableRow key={user.id} user={user} moderation={moderation} />
                ))}
              </tbody>
            </table>
          </div>

          <ul className="overflow-hidden rounded-lg border bg-card text-sm @2xl:hidden">
            {rows.map((user) => (
              <ListRow key={user.id} user={user} moderation={moderation} />
            ))}
          </ul>
        </>
      )}

      {moderation.dialog}
    </div>
  );
}
