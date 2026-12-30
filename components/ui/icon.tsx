"use client";

import { DynamicIcon } from "lucide-react/dynamic";

import { cn } from "@/lib/utils";

type DynamicIconProps = React.ComponentProps<typeof DynamicIcon>;

function Icon({ className, ...props }: DynamicIconProps) {
  const classes = cn("outline-none", className);

  return (
    <DynamicIcon
      size={18}
      tabIndex={-1}
      // Holds the space while the icon loads, so text next to it doesn't jump.
      fallback={() => <svg width={18} height={18} aria-hidden className={classes} />}
      {...props}
      className={classes}
    />
  );
}

export default Icon;
