"use client";

import { type FormEvent, startTransition, useActionState } from "react";

import { useWakePending } from "@/hooks/use-wake-pending";

/**
 * `useActionState` for a form that keeps its values. Use the returned handler as `onSubmit`.
 *
 * With `<form action>`, React resets the form after every action, also after a failed one. That
 * drops what was typed, and puts switches, checkboxes, and radio groups back to their value from
 * page load, even when they're controlled, so the next save would silently undo this one.
 */
export function useFormAction<State>(
  action: (prev: State | undefined, formData: FormData) => Promise<State | undefined>,
) {
  const [state, dispatch, isPending] = useActionState(action, undefined);
  useWakePending(isPending);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => dispatch(formData));
  }

  return [state, handleSubmit, isPending] as const;
}
