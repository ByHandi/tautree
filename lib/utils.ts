import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Without this, twMerge reads our own font sizes as text colors and drops one of the two.
const twMerge = extendTailwindMerge({
  extend: { theme: { text: ["display", "title", "stat", "body", "small"] } },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
