"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
} from "@/components/ui/responsive-dialog";
import { Spinner } from "@/components/ui/spinner";

type ConfirmDialogProps<T> = {
  /** What's about to be deleted. The dialog is open while there is one. */
  item: T | null;
  onClose: () => void;
  onConfirm: (item: T) => void;
  isPending: boolean;
  /** The title names the item, the description says what goes with it. */
  describe: (item: T) => { title: string; description: string; confirmLabel: string };
};

/** Asks before something is deleted for good. */
function ConfirmDialog<T>({
  item,
  onClose,
  onConfirm,
  isPending,
  describe,
}: ConfirmDialogProps<T>) {
  // Keep showing the last item while the dialog animates out.
  const [shown, setShown] = React.useState(item);
  if (item !== null && item !== shown) setShown(item);
  const text = shown === null ? null : describe(shown);

  return (
    <ResponsiveDialog open={item !== null} onOpenChange={(open) => !open && onClose()}>
      <ResponsiveDialogContent role="alertdialog">
        <ResponsiveDialogHeader>
          <ResponsiveDialogTitle className="wrap-anywhere">{text?.title}</ResponsiveDialogTitle>
          <ResponsiveDialogDescription className="wrap-anywhere">
            {text?.description}
          </ResponsiveDialogDescription>
        </ResponsiveDialogHeader>
        <ResponsiveDialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isPending}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={() => item !== null && onConfirm(item)}
            disabled={isPending}
          >
            {isPending && <Spinner />}
            {text?.confirmLabel}
          </Button>
        </ResponsiveDialogFooter>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}

export { ConfirmDialog };
