"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";

import { addSocial, removeSocial } from "./actions";

import { SocialIcon } from "@/components/social-icon";
import { Button } from "@/components/ui/button";
import Icon from "@/components/ui/icon";
import InputText from "@/components/ui/input-text";
import { SectionCard } from "@/components/ui/section-card";
import { Spinner } from "@/components/ui/spinner";
import { useFormAction } from "@/hooks/use-form-action";
import { useWakePending } from "@/hooks/use-wake-pending";
import { displayUrl } from "@/lib/links";
import { SOCIAL_MAX } from "@/lib/social";

export type SocialItem = { id: string; url: string };

export function SocialLinksManager({ socials }: { socials: SocialItem[] }) {
  const [items, setItems] = useState(socials);
  useEffect(() => setItems(socials), [socials]);

  const [state, handleAdd, isAdding] = useFormAction(addSocial);
  const [isPending, startTransition] = useTransition();
  useWakePending(isPending);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.ok) {
      formRef.current?.reset();
      toast.success("Social link added.");
    }
  }, [state]);

  function handleRemove(id: string) {
    setItems((prev) => prev.filter((s) => s.id !== id)); // optimistic
    startTransition(async () => {
      await removeSocial(id);
    });
  }

  const atMax = items.length >= SOCIAL_MAX;

  return (
    <SectionCard
      title="Social icons"
      description={`Small icons in your page header, separate from your link buttons. Up to ${SOCIAL_MAX}.`}
    >
      {items.length > 0 && (
        <ul className="flex flex-col gap-2">
          {items.map((s) => (
            <li key={s.id} className="flex items-center gap-3 min-h-11 rounded-md bg-muted pl-3">
              <SocialIcon url={s.url} className="size-4.5 shrink-0" />
              <span className="min-w-0 flex-1 truncate text-sm">{displayUrl(s.url)}</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleRemove(s.id)}
                disabled={isPending}
                aria-label={`Remove ${displayUrl(s.url)}`}
              >
                <Icon name="x" />
              </Button>
            </li>
          ))}
        </ul>
      )}

      {atMax ? (
        <p className="text-small text-muted-foreground">
          That’s all {SOCIAL_MAX}. Remove one to add another.
        </p>
      ) : (
        <form ref={formRef} onSubmit={handleAdd} className="flex items-start gap-2">
          <div className="flex-1">
            <InputText
              name="url"
              placeholder="https://instagram.com/username"
              required
              inputMode="url"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              aria-label="Social link URL"
            />
          </div>
          <Button type="submit" variant="outline" disabled={isAdding}>
            {isAdding ? <Spinner /> : <Icon name="plus" />}
            Add
          </Button>
        </form>
      )}

      {state?.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
    </SectionCard>
  );
}
