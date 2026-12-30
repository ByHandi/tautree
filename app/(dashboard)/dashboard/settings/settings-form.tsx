"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { updateProfile } from "./actions";

import { Button } from "@/components/ui/button";
import InputText from "@/components/ui/input-text";
import InputTextarea from "@/components/ui/input-textarea";
import { SectionCard } from "@/components/ui/section-card";
import { Spinner } from "@/components/ui/spinner";
import { UserAvatar } from "@/components/user-avatar";
import { useFormAction } from "@/hooks/use-form-action";
import { BIO_MAX, NAME_MAX } from "@/lib/profile";

type Props = {
  username: string;
  name: string | null;
  bio: string | null;
  avatarUrl: string | null;
};

export function SettingsForm({ username, name, bio, avatarUrl }: Props) {
  const [state, handleSubmit, isPending] = useFormAction(updateProfile);

  // Mirror inputs locally for the avatar, the name next to it, and the character count.
  const [nameValue, setNameValue] = useState(name ?? "");
  const [bioValue, setBioValue] = useState(bio ?? "");
  const [avatarValue, setAvatarValue] = useState(avatarUrl ?? "");
  const [brokenAvatar, setBrokenAvatar] = useState<string | null>(null);

  useEffect(() => {
    if (state?.ok) toast.success("Profile saved.");
  }, [state]);

  const displayName = nameValue.trim();
  const image = avatarValue.trim();

  return (
    <SectionCard title="Profile" description="Shown at the top of your public page.">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <UserAvatar
            user={{ name: displayName, username, image: image === brokenAvatar ? null : image }}
            onImageError={() => setBrokenAvatar(image)}
            className="size-16 text-2xl"
          />
          <div className="min-w-0">
            {displayName && <p className="truncate font-medium">{displayName}</p>}
            <p className="truncate text-body text-muted-foreground">@{username}</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <InputText
            name="name"
            label="Name"
            placeholder="Your display name"
            value={nameValue}
            onChange={(e) => setNameValue(e.target.value)}
            maxLength={NAME_MAX}
            autoComplete="name"
          />
          <InputText
            name="avatarUrl"
            label="Avatar image URL"
            placeholder="https://example.com/photo.jpg"
            description="Leave empty to use your initial."
            value={avatarValue}
            onChange={(e) => setAvatarValue(e.target.value)}
            inputMode="url"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
          />
        </div>

        <InputTextarea
          name="bio"
          label="Bio"
          placeholder="Tell us a little about yourself…"
          description={`${bioValue.length}/${BIO_MAX} characters`}
          value={bioValue}
          onChange={(e) => setBioValue(e.target.value)}
          maxLength={BIO_MAX}
          rows={3}
        />

        {state?.error && (
          <p role="alert" className="text-sm text-destructive">
            {state.error}
          </p>
        )}

        <Button type="submit" disabled={isPending} className="self-end max-md:self-stretch">
          {isPending && <Spinner />}
          Save profile
        </Button>
      </form>
    </SectionCard>
  );
}
