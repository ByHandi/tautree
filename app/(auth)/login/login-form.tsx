"use client";

import { useFormStatus } from "react-dom";

import { signInWithEmail, signInWithGoogle } from "./actions";

import { Button } from "@/components/ui/button";
import InputText from "@/components/ui/input-text";
import { Spinner } from "@/components/ui/spinner";
import { useFormAction } from "@/hooks/use-form-action";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.56c2.08-1.92 3.28-4.74 3.28-8.09Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.76c-.98.66-2.24 1.06-3.72 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.1a6.6 6.6 0 0 1 0-4.22V7.04H2.18a11 11 0 0 0 0 9.9l3.66-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.04l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38Z"
      />
    </svg>
  );
}

function GoogleButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="outline" className="w-full" disabled={pending}>
      {pending ? <Spinner /> : <GoogleIcon />}
      Continue with Google
    </Button>
  );
}

export function LoginForm({ error }: { error?: boolean }) {
  const [state, handleSubmit, isPending] = useFormAction(signInWithEmail);

  return (
    <div className="flex w-full flex-col gap-6">
      {error && (
        <p
          role="alert"
          className="rounded-md bg-destructive-soft px-3 py-2 text-center text-sm text-destructive"
        >
          Signing in didn’t work. Please try again.
        </p>
      )}

      <form action={signInWithGoogle}>
        <GoogleButton />
      </form>

      <div className="flex items-center gap-3 text-small text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>

      {/* Our own message instead of the browser's, so it looks and reads the same everywhere. */}
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <InputText
          type="email"
          name="email"
          label="Email"
          placeholder="you@example.com"
          autoComplete="email"
          errorMessage={isPending ? undefined : state?.error}
        />
        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending && <Spinner />}
          Send sign-in link
        </Button>
      </form>
    </div>
  );
}
