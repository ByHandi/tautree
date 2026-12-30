import { Logo } from "@/components/logo";

/** The logo in its square, with the name next to it. */
export function Wordmark() {
  return (
    <span className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
      <span
        aria-hidden
        className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground"
      >
        <Logo className="size-5" />
      </span>
      Tautree
    </span>
  );
}
