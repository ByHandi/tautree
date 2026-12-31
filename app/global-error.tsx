"use client";

import { useEffect } from "react";

import { Logo } from "@/components/logo";

/** The few design tokens this page needs, from globals.css. */
const STYLES = `
  body {
    --background: #f5f8f6; --foreground: #0e1814; --muted-foreground: #52645c; --ring: #0a7a55;
    margin: 0; min-height: 100dvh; box-sizing: border-box; padding: 3rem 1.25rem;
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2rem;
    background: var(--background); color: var(--foreground); text-align: center;
    font-family: system-ui, sans-serif; line-height: 1.5;
  }
  @media (prefers-color-scheme: dark) {
    body {
      --background: #0b1310; --foreground: #edf5f1; --muted-foreground: #9db0a7; --ring: #4fe8aa;
    }
  }
  h1 { margin: 0 0 0.5rem; font-size: 1.75rem; line-height: 2.25rem; font-weight: 600; }
  p { margin: 0; max-width: 24rem; color: var(--muted-foreground); }
  .brand { display: flex; align-items: center; gap: 0.625rem; font-size: 1.125rem; font-weight: 600; }
  .brand span { display: flex; padding: 0.375rem; border-radius: 0.5rem; }
  .brand svg { width: 1.25rem; height: 1.25rem; }
  .brand span, button { background: #4fe8aa; color: #07130e; }
  button {
    height: 2.75rem; padding: 0 1.125rem; border: 0; border-radius: 0.5rem; cursor: pointer;
    font: 500 0.875rem system-ui, sans-serif;
  }
  button:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
`;

/**
 * Last-resort boundary for errors thrown in the root layout itself. It replaces
 * the whole document, so it must render its own <html>/<body> and can't rely on
 * globals.css being loaded — hence its own styles, matching `CenteredPage`.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <style>{STYLES}</style>
        <div className="brand">
          <span aria-hidden>
            <Logo />
          </span>
          Tautree
        </div>
        <div>
          <h1>Something went wrong</h1>
          <p>The page couldn’t be loaded. Please try again.</p>
        </div>
        <button type="button" onClick={reset}>
          Try again
        </button>
      </body>
    </html>
  );
}
