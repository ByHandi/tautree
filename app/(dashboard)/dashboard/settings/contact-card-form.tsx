"use client";

import { useEffect } from "react";
import { toast } from "sonner";

import { updateContactCard } from "./actions";

import { Button } from "@/components/ui/button";
import InputSwitch from "@/components/ui/input-switch";
import InputText from "@/components/ui/input-text";
import { SectionCard } from "@/components/ui/section-card";
import { Spinner } from "@/components/ui/spinner";
import { useFormAction } from "@/hooks/use-form-action";
import { CONTACT_EMAIL_MAX, CONTACT_PHONE_MAX, CONTACT_TEXT_MAX } from "@/lib/vcard";

type Props = {
  contactEnabled: boolean;
  contactPhone: string | null;
  contactEmail: string | null;
  contactOrg: string | null;
  contactTitle: string | null;
};

/** Opt-in vCard: a "Save contact" button on the public page with these details. */
export function ContactCardForm({
  contactEnabled,
  contactPhone,
  contactEmail,
  contactOrg,
  contactTitle,
}: Props) {
  const [state, handleSubmit, isPending] = useFormAction(updateContactCard);

  useEffect(() => {
    if (state?.ok) toast.success("Contact card saved.");
  }, [state]);

  return (
    <SectionCard
      title="Contact card"
      description="Let visitors save you to their phone contacts with your name, bio, and profile link, plus the details below. Anyone who downloads your contact card can see them."
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <InputSwitch
          name="contactEnabled"
          label="Show a Save contact button"
          description="Adds a button under your social icons on your public page."
          defaultChecked={contactEnabled}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <InputText
            name="contactPhone"
            label="Phone"
            placeholder="+62 812-3456-7890"
            defaultValue={contactPhone ?? ""}
            maxLength={CONTACT_PHONE_MAX}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
          />
          <InputText
            name="contactEmail"
            label="Public email"
            placeholder="hello@example.com"
            defaultValue={contactEmail ?? ""}
            maxLength={CONTACT_EMAIL_MAX}
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="off"
            spellCheck={false}
          />
          <InputText
            name="contactOrg"
            label="Organization"
            placeholder="Company or organization"
            defaultValue={contactOrg ?? ""}
            maxLength={CONTACT_TEXT_MAX}
            autoComplete="organization"
          />
          <InputText
            name="contactTitle"
            label="Job title"
            placeholder="What you do"
            defaultValue={contactTitle ?? ""}
            maxLength={CONTACT_TEXT_MAX}
            autoComplete="organization-title"
          />
        </div>

        {state?.error && <p className="text-sm text-destructive">{state.error}</p>}

        <div className="flex justify-end">
          <Button type="submit" disabled={isPending}>
            {isPending && <Spinner />}
            Save
          </Button>
        </div>
      </form>
    </SectionCard>
  );
}
