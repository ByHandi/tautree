import type { Theme } from "@/lib/themes";

/** A tiny page in a theme's colors. Decorative: what it's next to names it. */
export function ThemeSwatch({ theme }: { theme: Theme }) {
  const button = { background: theme.card, borderColor: theme.cardBorder };

  return (
    <span
      aria-hidden
      className="flex h-20 flex-col items-center justify-center gap-1.5 rounded-sm border px-4"
      style={{ background: theme.page }}
    >
      <span className="size-4 rounded-full border" style={button} />
      <span className="h-1 w-8 rounded-full" style={{ background: theme.text }} />
      <span className="h-3 w-full rounded-xs border" style={button} />
      <span className="h-3 w-full rounded-xs border" style={button} />
    </span>
  );
}
