import { redirect } from "next/navigation";

import { AppearanceForm } from "./appearance-form";

import { auth } from "@/auth";
import { parseButtonFill, parseButtonShape } from "@/lib/button-style";
import { db } from "@/lib/db";
import { parseFont } from "@/lib/fonts";
import { getPreview } from "@/lib/preview";
import { DEFAULT_CUSTOM_PALETTE, DEFAULT_THEME, isThemeId, parseCustomPalette } from "@/lib/themes";

export default async function AppearancePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const [user, preview] = await Promise.all([
    db.user.findUnique({
      where: { id: session.user.id },
      select: { theme: true, customTheme: true, buttonShape: true, buttonFill: true, font: true },
    }),
    getPreview(session.user.id),
  ]);
  if (!user) redirect("/login");

  const current = isThemeId(user.theme) ? user.theme : DEFAULT_THEME;
  const customPalette = parseCustomPalette(user.customTheme) ?? DEFAULT_CUSTOM_PALETTE;

  return (
    <AppearanceForm
      preview={preview}
      current={current}
      customPalette={customPalette}
      buttonShape={parseButtonShape(user.buttonShape)}
      buttonFill={parseButtonFill(user.buttonFill)}
      font={parseFont(user.font)}
    />
  );
}
