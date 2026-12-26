"use server";

import { randomBytes } from "node:crypto";
import { Resolver } from "node:dns/promises";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import {
  customDomainsEnabled,
  hasVerificationRecord,
  validateCustomDomain,
  verificationRecordName,
} from "@/lib/custom-domain";
import { db } from "@/lib/db";
import { normalizeUrl } from "@/lib/links";
import { validateAvatarUrl, validateBio, validateName } from "@/lib/profile";
import { rateLimit } from "@/lib/rate-limit";
import { APP_DOMAIN } from "@/lib/site";
import { SOCIAL_MAX } from "@/lib/social";
import { validateContactEmail, validateContactPhone, validateContactText } from "@/lib/vcard";

export type ProfileFormState = { error?: string; ok?: boolean } | undefined;

export async function updateProfile(
  _prev: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const name = validateName(String(formData.get("name") ?? ""));
  if (!name.ok) return { error: name.reason };

  const bio = validateBio(String(formData.get("bio") ?? ""));
  if (!bio.ok) return { error: bio.reason };

  const avatar = validateAvatarUrl(String(formData.get("avatarUrl") ?? ""));
  if (!avatar.ok) return { error: avatar.reason };

  let username: string | null;
  try {
    const updated = await db.user.update({
      where: { id: session.user.id },
      data: { name: name.name, bio: bio.bio, avatarUrl: avatar.url },
      select: { username: true },
    });
    username = updated.username;
  } catch {
    return { error: "Couldn't save. Please try again." };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/settings");
  // Refresh the public page so the new name/bio/avatar show up immediately.
  if (username) revalidatePath(`/${username}`);

  return { ok: true };
}

export type ContactFormState = { error?: string; ok?: boolean } | undefined;

type ContactData = {
  contactEnabled: boolean;
  contactPhone: string | null;
  contactEmail: string | null;
  contactOrg: string | null;
  contactTitle: string | null;
};

/** Validate the contact card form; returns the first error message, if any. */
function parseContactForm(formData: FormData): { data: ContactData } | { error: string } {
  const field = (key: string) => String(formData.get(key) ?? "");
  const checks = {
    contactPhone: validateContactPhone(field("contactPhone")),
    contactEmail: validateContactEmail(field("contactEmail")),
    contactOrg: validateContactText(field("contactOrg"), "Organization"),
    contactTitle: validateContactText(field("contactTitle"), "Job title"),
  };

  const values: Partial<ContactData> = {};
  for (const [key, check] of Object.entries(checks)) {
    if (!check.ok) return { error: check.reason };
    values[key as keyof typeof checks] = check.value;
  }

  return {
    data: { ...(values as ContactData), contactEnabled: formData.get("contactEnabled") === "on" },
  };
}

export async function updateContactCard(
  _prev: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const parsed = parseContactForm(formData);
  if ("error" in parsed) return { error: parsed.error };

  let username: string | null;
  try {
    const updated = await db.user.update({
      where: { id: session.user.id },
      data: parsed.data,
      select: { username: true },
    });
    username = updated.username;
  } catch {
    return { error: "Couldn't save. Please try again." };
  }

  revalidatePath("/dashboard/settings");
  // The public page shows or hides the "Save contact" button.
  if (username) revalidatePath(`/${username}`);

  return { ok: true };
}

async function revalidateSocials(userId: string) {
  const user = await db.user.findUnique({ where: { id: userId }, select: { username: true } });
  revalidatePath("/dashboard/settings");
  if (user?.username) revalidatePath(`/${user.username}`);
}

export type SocialFormState = { error?: string; ok?: boolean } | undefined;

export async function addSocial(
  _prev: SocialFormState,
  formData: FormData,
): Promise<SocialFormState> {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const userId = session.user.id;

  const parsed = normalizeUrl(String(formData.get("url") ?? ""));
  if (!parsed.ok) return { error: parsed.reason };

  const count = await db.socialLink.count({ where: { userId } });
  if (count >= SOCIAL_MAX) return { error: `You can add up to ${SOCIAL_MAX} social links.` };

  const last = await db.socialLink.findFirst({
    where: { userId },
    orderBy: { order: "desc" },
    select: { order: true },
  });

  try {
    await db.socialLink.create({
      data: { userId, url: parsed.url, order: (last?.order ?? -1) + 1 },
    });
  } catch {
    return { error: "Couldn't save. Please try again." };
  }

  await revalidateSocials(userId);
  return { ok: true };
}

export async function removeSocial(id: string): Promise<void> {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  // deleteMany scopes to the owner — no cross-user deletes.
  await db.socialLink.deleteMany({ where: { id, userId: session.user.id } });
  await revalidateSocials(session.user.id);
}

export type DomainFormState = { error?: string; ok?: boolean } | undefined;

/** Connect a domain. It isn't served until `verifyCustomDomain` proves ownership. */
export async function addCustomDomain(
  _prev: DomainFormState,
  formData: FormData,
): Promise<DomainFormState> {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const userId = session.user.id;
  if (!customDomainsEnabled()) return { error: "Custom domains aren't enabled on this site." };

  const check = validateCustomDomain(String(formData.get("domain") ?? ""), APP_DOMAIN);
  if (!check.ok) return { error: check.reason };

  const existing = await db.customDomain.findUnique({ where: { userId }, select: { id: true } });
  if (existing) return { error: "Remove your current domain before adding another one." };

  try {
    await db.customDomain.create({
      data: { userId, domain: check.domain, token: randomBytes(16).toString("hex") },
    });
  } catch {
    return { error: "Couldn't save. Please try again." };
  }

  revalidatePath("/dashboard/settings");
  return { ok: true };
}

/** Look up the TXT record and, if it carries the owner's token, start serving the domain. */
export async function verifyCustomDomain(): Promise<DomainFormState> {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const userId = session.user.id;
  if (!customDomainsEnabled()) return { error: "Custom domains aren't enabled on this site." };

  if (!rateLimit(`domain-verify:${userId}`, { limit: 10, windowMs: 60_000 }).success) {
    return { error: "Too many attempts. Wait a minute and try again." };
  }

  const claim = await db.customDomain.findUnique({
    where: { userId },
    select: { domain: true, token: true },
  });
  if (!claim) return { error: "Domain not found." };

  const records = await lookupTxt(verificationRecordName(claim.domain));
  if (!records) return { error: "DNS lookup failed. Please try again in a moment." };
  if (!hasVerificationRecord(records, claim.token)) {
    return { error: "TXT record not found yet. DNS changes can take a while to show up." };
  }

  try {
    // The latest proof wins: a domain that changed hands leaves its previous account.
    const [, verified] = await db.$transaction([
      db.customDomain.updateMany({
        where: { verifiedDomain: claim.domain, NOT: { userId } },
        data: { verifiedDomain: null, verifiedAt: null },
      }),
      // Matching on the token too: the claim may have changed during the lookup.
      db.customDomain.updateMany({
        where: { userId, ...claim },
        data: { verifiedDomain: claim.domain, verifiedAt: new Date() },
      }),
    ]);
    if (verified.count === 0) return { error: "Domain not found." };
  } catch {
    return { error: "Couldn't save. Please try again." };
  }

  revalidatePath("/dashboard/settings");
  return { ok: true };
}

export async function removeCustomDomain(): Promise<void> {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  await db.customDomain.deleteMany({ where: { userId: session.user.id } });
  revalidatePath("/dashboard/settings");
}

/** TXT records for a name: empty when there are none, null when the lookup itself failed. */
async function lookupTxt(name: string): Promise<string[][] | null> {
  try {
    return await new Resolver({ timeout: 3000, tries: 2 }).resolveTxt(name);
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    return code === "ENOTFOUND" || code === "ENODATA" ? [] : null;
  }
}
