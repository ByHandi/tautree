"use client";

import {
  type Announcements,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  type UniqueIdentifier,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useEffect, useId, useState, useTransition } from "react";
import { toast } from "sonner";

import { deleteLink, reorderLinks, toggleLink } from "./actions";
import { LinkFormDialog } from "./link-form-dialog";
import { HeaderRow, type LinkItem, LinkRow } from "./link-rows";

import { Logo } from "@/components/logo";
import { PageHeader } from "@/components/page-header";
import { type PreviewData, PreviewLayout } from "@/components/page-preview";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import Icon from "@/components/ui/icon";
import { Spinner } from "@/components/ui/spinner";
import { useWakePending } from "@/hooks/use-wake-pending";
import { type LinkKind, groupLinks } from "@/lib/links";

/** What a screen reader hears while a link is moved with the keyboard. */
function dragAnnouncements(items: LinkItem[]): Announcements {
  const title = (id: UniqueIdentifier) => items.find((l) => l.id === id)?.title ?? "Link";
  const place = (id: UniqueIdentifier) =>
    `position ${items.findIndex((l) => l.id === id) + 1} of ${items.length}`;

  return {
    onDragStart: ({ active }) => `Picked up ${title(active.id)}, ${place(active.id)}.`,
    onDragOver: ({ active, over }) =>
      over ? `${title(active.id)} is over ${place(over.id)}.` : undefined,
    onDragEnd: ({ active, over }) =>
      `${title(active.id)} was dropped${over ? ` at ${place(over.id)}` : ""}.`,
    onDragCancel: ({ active }) => `Moving ${title(active.id)} was cancelled.`,
  };
}

function EmptyLinks({ onAdd }: { onAdd: (kind: LinkKind) => void }) {
  return (
    <div className="flex flex-col items-center gap-5 rounded-lg border bg-card px-6 py-14 text-center">
      <Logo className="size-12 text-brand" />
      <div className="flex max-w-md flex-col gap-1">
        <h2 className="text-xl font-semibold tracking-tight">
          Your page is ready for its first link
        </h2>
        <p className="text-body text-balance text-muted-foreground">
          Start with the one people ask you for most. You can reorder, group, and schedule links
          later.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button onClick={() => onAdd("LINK")}>
          <Icon name="plus" />
          Add link
        </Button>
        <Button variant="outline" onClick={() => onAdd("EMBED")}>
          <Icon name="play" />
          Add embed
        </Button>
      </div>
    </div>
  );
}

export function LinksManager({ links, preview }: { links: LinkItem[]; preview: PreviewData }) {
  // The open form: a link to edit, or the type a new one starts with.
  const [form, setForm] = useState<{ link: LinkItem | null; kind: LinkKind } | null>(null);
  const [deleting, setDeleting] = useState<LinkItem | null>(null);
  const [isPending, startTransition] = useTransition();
  useWakePending(isPending);
  // Stable, hydration-safe id for DndContext. Without it, dnd-kit falls back to
  // a module-global counter that diverges between server and client renders,
  // producing an aria-describedby hydration mismatch.
  const dndId = useId();

  // Local copy so drag reordering is optimistic; re-sync when the server sends
  // a fresh list (add/edit/delete/reorder all revalidate this page).
  const [items, setItems] = useState(links);
  useEffect(() => setItems(links), [links]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const rowActions = {
    isPending,
    onToggle: handleToggle,
    onEdit: (link: LinkItem) => setForm({ link, kind: link.type }),
    onDelete: setDeleting,
  };
  const add = (kind: LinkKind) => setForm({ link: null, kind });

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = items.findIndex((l) => l.id === active.id);
    const newIndex = items.findIndex((l) => l.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const next = arrayMove(items, oldIndex, newIndex);
    setItems(next); // optimistic
    startTransition(async () => {
      await reorderLinks(next.map((l) => l.id));
    });
  }

  function handleToggle(link: LinkItem, next: boolean) {
    setItems((all) => all.map((l) => (l.id === link.id ? { ...l, isActive: next } : l))); // optimistic
    startTransition(async () => {
      await toggleLink(link.id, next);
    });
  }

  function handleDelete() {
    if (!deleting) return;
    const id = deleting.id;
    startTransition(async () => {
      await deleteLink(id);
      toast.success("Link deleted.");
      setDeleting(null);
    });
  }

  return (
    <PreviewLayout
      header={
        <PageHeader
          title="Links"
          description="Drag to reorder. Links sit under the header above them, the way visitors see them."
          actions={
            items.length > 0 && (
              <>
                <Button variant="outline" onClick={() => add("HEADER")}>
                  <Icon name="heading" />
                  Add header
                </Button>
                <Button onClick={() => add("LINK")}>
                  <Icon name="plus" />
                  Add link
                </Button>
              </>
            )
          }
        />
      }
      preview={preview}
    >
      {items.length === 0 ? (
        <EmptyLinks onAdd={add} />
      ) : (
        <DndContext
          id={dndId}
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
          accessibility={{ announcements: dragAnnouncements(items) }}
        >
          <SortableContext items={items.map((l) => l.id)} strategy={verticalListSortingStrategy}>
            <ul className="@container flex flex-col">
              {groupLinks(items).flatMap(({ header, links: grouped }) => [
                header && (
                  <HeaderRow
                    key={header.id}
                    link={header}
                    linkCount={grouped.length}
                    {...rowActions}
                  />
                ),
                ...grouped.map((link, index) => (
                  <LinkRow
                    key={link.id}
                    link={link}
                    branch={header && (index === grouped.length - 1 ? "last" : "middle")}
                    {...rowActions}
                  />
                )),
              ])}
            </ul>
          </SortableContext>
        </DndContext>
      )}

      {form && (
        <LinkFormDialog
          key={form.link?.id ?? "new"}
          link={form.link}
          initialKind={form.kind}
          onClose={() => setForm(null)}
        />
      )}

      <Dialog open={deleting !== null} onOpenChange={(open) => !open && setDeleting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete link?</DialogTitle>
            <DialogDescription>
              The link “{deleting?.title}” will be permanently deleted. This action can’t be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)} disabled={isPending}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isPending}>
              {isPending && <Spinner />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PreviewLayout>
  );
}
