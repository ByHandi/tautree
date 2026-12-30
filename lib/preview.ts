import type { PreviewData } from "@/components/page-preview";
import { getPublicProfile } from "@/lib/public-profile";
import { APP_URL } from "@/lib/site";

/** Load the live preview of a user's own page. */
export async function getPreview(userId: string): Promise<PreviewData> {
  const profile = await getPublicProfile({ id: userId });
  return { profile, url: `${APP_URL}/${profile?.username ?? ""}` };
}
