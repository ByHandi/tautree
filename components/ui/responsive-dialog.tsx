"use client";

import * as React from "react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/**
 * Track the part of the screen the on-screen keyboard leaves free, as CSS variables on the
 * dialog. A `fixed` bottom sheet would otherwise stay behind the keyboard on iOS.
 */
function useVisibleViewport() {
  const [style, setStyle] = React.useState<React.CSSProperties>({});

  React.useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;

    const update = () => {
      const hidden = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
      setStyle({
        "--visible-height": `${viewport.height}px`,
        "--visible-bottom": `${hidden}px`,
      } as React.CSSProperties);
    };

    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    return () => {
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
    };
  }, []);

  return style;
}

/**
 * What to focus once the dialog closes: whatever had focus when it opened. Radix only does this for
 * dialogs with a trigger, not for ones opened from code. A menu item is gone by then, so its menu's
 * button takes its place.
 */
function useReturnFocus() {
  const target = React.useRef<HTMLElement | null>(null);

  return {
    remember: () => {
      const active = document.activeElement as HTMLElement | null;
      const menuButtonId = active?.closest("[role=menu]")?.getAttribute("aria-labelledby");
      target.current = menuButtonId ? document.getElementById(menuButtonId) : active;
    },
    restore: (event: Event) => {
      if (!target.current?.isConnected) return;
      event.preventDefault();
      target.current.focus();
    },
  };
}

/**
 * A centered dialog on desktop, a bottom sheet on mobile. It's one dialog that CSS moves, not
 * two components to switch between, so rotating a phone doesn't lose what was typed.
 */
function ResponsiveDialogContent({
  className,
  style,
  ...props
}: React.ComponentProps<typeof DialogContent>) {
  const viewportStyle = useVisibleViewport();
  const returnFocus = useReturnFocus();

  return (
    <DialogContent
      className={cn(
        "flex max-h-[calc(var(--visible-height,100dvh)-2rem)] flex-col gap-5",
        "max-md:top-auto max-md:bottom-[var(--visible-bottom,0px)] max-md:left-0 max-md:w-full max-md:max-w-none sm:max-md:max-w-none max-md:translate-x-0 max-md:translate-y-0 max-md:rounded-b-none max-md:border-x-0 max-md:border-b-0 max-md:p-4 max-md:pb-[max(1rem,env(safe-area-inset-bottom))]",
        "max-md:data-open:slide-in-from-bottom-10 max-md:data-open:zoom-in-100 max-md:data-closed:slide-out-to-bottom-10 max-md:data-closed:zoom-out-100",
        className,
      )}
      style={{ ...viewportStyle, ...style }}
      onOpenAutoFocus={() => {
        returnFocus.remember();
        // A message left from the last action would cover the sheet on a phone.
        toast.dismiss();
      }}
      onCloseAutoFocus={returnFocus.restore}
      {...props}
    />
  );
}

/** The part that scrolls when the dialog is taller than the screen. */
function ResponsiveDialogBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="responsive-dialog-body"
      // The negative margin leaves room for focus rings, which `overflow` would cut off.
      className={cn(
        "-mx-1 flex min-h-0 flex-col gap-5 overflow-y-auto px-1 py-0.5 *:shrink-0",
        className,
      )}
      {...props}
    />
  );
}

/** Buttons: right-aligned on desktop, sharing the full width on mobile. */
function ResponsiveDialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="responsive-dialog-footer"
      className={cn(
        "flex shrink-0 gap-2 max-md:grid max-md:auto-cols-fr max-md:grid-flow-col md:justify-end",
        className,
      )}
      {...props}
    />
  );
}

export {
  Dialog as ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogContent,
  DialogDescription as ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  DialogHeader as ResponsiveDialogHeader,
  DialogTitle as ResponsiveDialogTitle,
  DialogTrigger as ResponsiveDialogTrigger,
};
