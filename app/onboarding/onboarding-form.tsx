"use client";

import { useEffect, useRef, useState } from "react";

import { claimUsername } from "./actions";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import Icon from "@/components/ui/icon";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { useFormAction } from "@/hooks/use-form-action";
import { APP_DOMAIN } from "@/lib/site";
import { USERNAME_MAX, USERNAME_MIN, normalizeUsername, validateUsername } from "@/lib/username";
import { cn } from "@/lib/utils";

type Availability =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "available" }
  | { status: "taken"; reason: string };

function StatusIcon({ status }: { status: Availability["status"] }) {
  switch (status) {
    case "checking":
      return <Spinner />;
    case "available":
      return <Icon name="check" className="size-4.5 text-brand" />;
    case "taken":
      return <Icon name="x" className="size-4.5 text-destructive" />;
    case "idle":
      return null;
  }
}

function StatusText({ check, username }: { check: Availability; username: string }) {
  switch (check.status) {
    case "checking":
      return "Checking…";
    case "available":
      return `${APP_DOMAIN}/${username} is available.`;
    case "taken":
      return check.reason;
    case "idle":
      return `${USERNAME_MIN} to ${USERNAME_MAX} letters, numbers, or underscores.`;
  }
}

export function OnboardingForm({ suggestion }: { suggestion: string }) {
  const [username, setUsername] = useState(suggestion);
  const [check, setCheck] = useState<Availability>({ status: "idle" });
  const [state, handleSubmit, isPending] = useFormAction(claimUsername);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const value = normalizeUsername(username);
    const valid = validateUsername(value);

    if (!valid.ok) {
      setCheck(value.length === 0 ? { status: "idle" } : { status: "taken", reason: valid.reason });
      return;
    }

    setCheck({ status: "checking" });
    const controller = new AbortController();
    abortRef.current?.abort();
    abortRef.current = controller;

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/username/check?u=${encodeURIComponent(value)}`, {
          signal: controller.signal,
        });
        const data: { available: boolean; reason?: string } = await res.json();
        setCheck(
          data.available
            ? { status: "available" }
            : { status: "taken", reason: data.reason ?? "Not available." },
        );
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setCheck({
          status: "taken",
          reason: "Couldn’t check this name. Check your connection, then edit it to try again.",
        });
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [username]);

  const canSubmit = check.status === "available" && !isPending;
  const isRejected = check.status === "taken";

  return (
    <form onSubmit={handleSubmit} className="flex w-full flex-col gap-4">
      <Field className="gap-1.5">
        <FieldLabel htmlFor="username">Username</FieldLabel>
        <InputGroup>
          {/* A long domain gives way to the name; the message below has the full address. */}
          <InputGroupAddon className="min-w-0 shrink">
            <span className="truncate font-normal">{APP_DOMAIN}/</span>
          </InputGroupAddon>
          <InputGroupInput
            id="username"
            name="username"
            value={username}
            onChange={(e) => setUsername(normalizeUsername(e.target.value))}
            maxLength={USERNAME_MAX}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder="you"
            aria-invalid={isRejected}
            aria-describedby="username-status"
            className="min-w-36"
          />
          <InputGroupAddon align="inline-end" className="w-10 shrink-0 px-0" aria-hidden>
            <StatusIcon status={check.status} />
          </InputGroupAddon>
        </InputGroup>
        <p
          id="username-status"
          role="status"
          className={cn(
            "min-h-4.5 text-small wrap-anywhere text-muted-foreground",
            check.status === "available" && "text-brand",
            isRejected && "text-destructive",
          )}
        >
          <StatusText check={check} username={username} />
        </p>
      </Field>

      {state?.error && !isPending && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}

      <Button type="submit" className="w-full" disabled={!canSubmit}>
        {isPending && <Spinner />}
        Continue
      </Button>
    </form>
  );
}
