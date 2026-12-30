"use client";

import { RadioGroup } from "radix-ui";

import Icon from "@/components/ui/icon";
import { cn } from "@/lib/utils";

export type SegmentedOption<T extends string> = {
  value: T;
  label: string;
  icon?: React.ComponentProps<typeof Icon>["name"];
};

type SegmentedControlProps<T extends string> = {
  options: readonly SegmentedOption<T>[];
  value: T | undefined;
  onChange: (value: T) => void;
  className?: string;
} & ({ "aria-label": string } | { "aria-labelledby": string });

/** One choice out of a few. A radio group underneath: arrow keys move the selection. */
function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  className,
  ...labelling
}: SegmentedControlProps<T>) {
  return (
    <RadioGroup.Root
      data-slot="segmented-control"
      value={value ?? ""}
      onValueChange={(next) => onChange(next as T)}
      className={cn("grid h-9 gap-0.5 rounded-md bg-muted p-[3px] max-md:h-11", className)}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      {...labelling}
    >
      {options.map((option) => (
        <RadioGroup.Item
          key={option.value}
          value={option.value}
          className="relative flex min-w-0 items-center justify-center gap-1.5 rounded-sm px-1 text-sm sm:px-2 font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:after:absolute pointer-coarse:after:-inset-y-[3px] pointer-coarse:after:inset-x-0 data-checked:bg-raised data-checked:text-foreground data-checked:shadow-sm"
        >
          {option.icon && <Icon name={option.icon} className="size-4.5 shrink-0" />}
          <span className="truncate">{option.label}</span>
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}

export { SegmentedControl };
