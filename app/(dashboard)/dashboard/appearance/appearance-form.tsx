"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";

import { type ThemeFormState, updateTheme } from "./actions";

import { PageHeader } from "@/components/page-header";
import { PreviewButton, type PreviewData, PreviewLayout } from "@/components/page-preview";
import { Button } from "@/components/ui/button";
import Icon from "@/components/ui/icon";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Spinner } from "@/components/ui/spinner";
import { useWakePending } from "@/hooks/use-wake-pending";
import {
  BUTTON_FILLS,
  BUTTON_SHAPES,
  type ButtonFill,
  type ButtonShape,
  linkButtonAppearance,
} from "@/lib/button-style";
import { FONT_OPTIONS, type FontId, fontStack } from "@/lib/fonts";
import {
  CUSTOM_PALETTE_FIELDS,
  CUSTOM_THEME_ID,
  type CustomPalette,
  THEME_LIST,
  type Theme,
  type ThemeId,
  customTheme,
} from "@/lib/themes";
import { cn } from "@/lib/utils";

function ThemeSwatch({ theme }: { theme: { page: string; card: string; cardBorder: string } }) {
  return (
    <span
      className="flex h-28 flex-col items-center justify-center gap-2 overflow-hidden rounded-lg border px-3"
      style={{ background: theme.page }}
    >
      <span
        className="size-6 rounded-full"
        style={{ background: theme.card, border: `1px solid ${theme.cardBorder}` }}
      />
      <span
        className="h-4 w-full rounded-md border"
        style={{ background: theme.card, borderColor: theme.cardBorder }}
      />
      <span
        className="h-4 w-full rounded-md border"
        style={{ background: theme.card, borderColor: theme.cardBorder }}
      />
    </span>
  );
}

/** Two sample buttons on the selected theme's background, in the chosen font. */
function ButtonSample({
  theme,
  shape,
  fill,
  font,
}: {
  theme: Theme;
  shape: ButtonShape;
  fill: ButtonFill;
  font: FontId;
}) {
  const btn = linkButtonAppearance(theme, shape, fill);

  return (
    <div
      className="flex flex-col gap-3 rounded-lg p-4"
      style={{ background: theme.page, fontFamily: fontStack(font) }}
    >
      <span className="text-center text-base font-semibold" style={{ color: theme.text }}>
        Aa — your name
      </span>
      {[0, 1].map((i) => (
        <span
          key={i}
          className={cn(
            "flex items-center justify-center px-5 py-3 text-sm font-medium transition-all",
            btn.shadow && "shadow-xs",
          )}
          style={{
            background: btn.background,
            color: btn.color,
            borderColor: btn.borderColor,
            borderWidth: btn.borderWidth,
            borderStyle: "solid",
            borderRadius: btn.borderRadius,
          }}
        >
          {i === 0 ? "My link" : "Another link"}
        </span>
      ))}
    </div>
  );
}

function paletteDiffers(a: CustomPalette, b: CustomPalette) {
  return CUSTOM_PALETTE_FIELDS.some(({ key }) => a[key] !== b[key]);
}

export function AppearanceForm({
  preview,
  current,
  customPalette,
  buttonShape,
  buttonFill,
  font,
}: {
  preview: PreviewData;
  current: ThemeId;
  customPalette: CustomPalette;
  buttonShape: ButtonShape;
  buttonFill: ButtonFill;
  font: FontId;
}) {
  const [selected, setSelected] = useState<ThemeId>(current);
  const [palette, setPalette] = useState<CustomPalette>(customPalette);
  const [shape, setShape] = useState<ButtonShape>(buttonShape);
  const [fill, setFill] = useState<ButtonFill>(buttonFill);
  const [fontId, setFontId] = useState<FontId>(font);
  const [state, formAction, isPending] = useActionState<ThemeFormState, FormData>(
    updateTheme,
    undefined,
  );
  useWakePending(isPending);

  useEffect(() => {
    if (state?.ok) toast.success("Appearance saved.");
  }, [state]);

  const isCustom = selected === CUSTOM_THEME_ID;
  const unchanged =
    !(isCustom && paletteDiffers(palette, customPalette)) &&
    [
      [selected, current],
      [shape, buttonShape],
      [fill, buttonFill],
      [fontId, font],
    ].every(([chosen, saved]) => chosen === saved);

  const customPreset = customTheme(palette);

  // Theme the live button preview reflects: the custom palette, or the picked preset.
  const previewTheme: Theme = isCustom
    ? customPreset
    : (THEME_LIST.find((t) => t.id === selected) ?? THEME_LIST[0]);

  // The page as it would look with the choices made so far, saved or not.
  const profile = preview.profile && {
    ...preview.profile,
    theme: selected,
    customTheme: palette,
    buttonShape: shape,
    buttonFill: fill,
    font: fontId,
  };

  return (
    <PreviewLayout
      header={
        <PageHeader
          title="Appearance"
          description="Pick a color theme and button style for your public page."
          actions={<PreviewButton profile={profile} />}
        />
      }
      preview={{ ...preview, profile }}
    >
      <div className="flex max-w-3xl flex-col gap-6">
        <form action={formAction} className="flex flex-col gap-6">
          <input type="hidden" name="theme" value={selected} />
          <input type="hidden" name="buttonShape" value={shape} />
          <input type="hidden" name="buttonFill" value={fill} />
          <input type="hidden" name="font" value={fontId} />

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {THEME_LIST.map((theme) => {
              const isSelected = selected === theme.id;
              return (
                <button
                  type="button"
                  key={theme.id}
                  onClick={() => setSelected(theme.id)}
                  aria-pressed={isSelected}
                  className={cn(
                    "group relative flex flex-col gap-2 rounded-xl border-2 p-2 text-left transition-colors",
                    isSelected ? "border-brand" : "border-transparent hover:border-border",
                  )}
                >
                  <ThemeSwatch theme={theme} />
                  <span className="flex items-center justify-between px-1 text-sm font-medium">
                    {theme.label}
                    {isSelected && <Icon name="check" className="size-4 text-brand" />}
                  </span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setSelected(CUSTOM_THEME_ID)}
              aria-pressed={isCustom}
              className={cn(
                "group relative flex flex-col gap-2 rounded-xl border-2 p-2 text-left transition-colors",
                isCustom ? "border-brand" : "border-transparent hover:border-border",
              )}
            >
              <ThemeSwatch theme={customPreset} />
              <span className="flex items-center justify-between px-1 text-sm font-medium">
                <span className="flex items-center gap-1.5">
                  <Icon name="palette" className="size-3.5" />
                  Custom
                </span>
                {isCustom && <Icon name="check" className="size-4 text-brand" />}
              </span>
            </button>
          </div>

          {isCustom && (
            <div className="grid grid-cols-1 gap-3 rounded-xl border p-4 sm:grid-cols-2">
              {CUSTOM_PALETTE_FIELDS.map(({ key, label }) => (
                <label
                  key={key}
                  className="flex items-center justify-between gap-3 text-sm font-medium"
                >
                  {label}
                  <span className="flex items-center gap-2">
                    <span className="font-mono text-xs text-muted-foreground uppercase">
                      {palette[key]}
                    </span>
                    <input
                      type="color"
                      name={key}
                      value={palette[key]}
                      onChange={(e) => setPalette((p) => ({ ...p, [key]: e.target.value }))}
                      className="size-8 cursor-pointer rounded-md border bg-transparent p-0.5"
                      aria-label={label}
                    />
                  </span>
                </label>
              ))}
            </div>
          )}

          <div className="flex flex-col gap-4 rounded-xl border p-4">
            <div className="flex flex-col gap-1">
              <p className="text-sm font-medium">Buttons &amp; font</p>
              <p className="text-xs text-muted-foreground">
                Shape and fill of your link buttons, and the page font.
              </p>
            </div>

            <ButtonSample theme={previewTheme} shape={shape} fill={fill} font={fontId} />

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-muted-foreground">Shape</span>
                <SegmentedControl
                  aria-label="Button shape"
                  options={BUTTON_SHAPES}
                  value={shape}
                  onChange={setShape}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-muted-foreground">Fill</span>
                <SegmentedControl
                  aria-label="Button fill"
                  options={BUTTON_FILLS}
                  value={fill}
                  onChange={setFill}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-muted-foreground">Font</span>
              <SegmentedControl
                aria-label="Font"
                options={FONT_OPTIONS.map((f) => ({ value: f.id, label: f.label }))}
                value={fontId}
                onChange={setFontId}
              />
            </div>
          </div>

          {state?.error && <p className="text-sm text-destructive">{state.error}</p>}

          <div className="flex justify-end">
            <Button type="submit" disabled={isPending || unchanged}>
              {isPending && <Spinner />}
              Save
            </Button>
          </div>
        </form>
      </div>
    </PreviewLayout>
  );
}
