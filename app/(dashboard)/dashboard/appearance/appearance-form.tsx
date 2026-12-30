"use client";

import { RadioGroup } from "radix-ui";
import { useEffect, useId, useState } from "react";
import { toast } from "sonner";

import { updateTheme } from "./actions";

import { PageHeader } from "@/components/page-header";
import { PreviewButton, type PreviewData, PreviewLayout } from "@/components/page-preview";
import { Button } from "@/components/ui/button";
import Icon from "@/components/ui/icon";
import { SectionCard } from "@/components/ui/section-card";
import { SegmentedControl, type SegmentedOption } from "@/components/ui/segmented-control";
import { Spinner } from "@/components/ui/spinner";
import { useFormAction } from "@/hooks/use-form-action";
import { BUTTON_FILLS, BUTTON_SHAPES, type ButtonFill, type ButtonShape } from "@/lib/button-style";
import { FONT_OPTIONS, type FontId } from "@/lib/fonts";
import {
  CUSTOM_PALETTE_FIELDS,
  CUSTOM_THEME_ID,
  type CustomPalette,
  THEME_LIST,
  type Theme,
  type ThemeId,
  customTheme,
} from "@/lib/themes";

/** A tiny page in a theme's colors. Decorative: the option's label names it. */
function ThemeSwatch({ theme }: { theme: Theme }) {
  const button = { background: theme.card, borderColor: theme.cardBorder };

  return (
    <span
      aria-hidden
      className="flex h-20 flex-col items-center justify-center gap-1.5 rounded-sm border px-4"
      style={{ background: theme.page }}
    >
      <span className="size-4 rounded-full border" style={button} />
      <span className="h-1 w-8 rounded-full" style={{ background: theme.text }} />
      <span className="h-3 w-full rounded-xs border" style={button} />
      <span className="h-3 w-full rounded-xs border" style={button} />
    </span>
  );
}

/** The presets and the custom theme. A radio group underneath: arrow keys move the selection. */
function ThemePicker({
  custom,
  value,
  onChange,
}: {
  custom: Theme;
  value: ThemeId;
  onChange: (value: ThemeId) => void;
}) {
  return (
    <RadioGroup.Root
      aria-label="Theme"
      value={value}
      onValueChange={(next) => onChange(next as ThemeId)}
      className="grid grid-cols-2 gap-3 sm:grid-cols-4"
    >
      {[...THEME_LIST, custom].map((theme) => (
        <RadioGroup.Item
          key={theme.id}
          value={theme.id}
          aria-label={theme.label}
          className="flex min-w-0 flex-col gap-2 rounded-md border p-2 text-left transition-colors outline-none hover:border-input focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-checked:border-brand data-checked:bg-accent data-checked:ring-1 data-checked:ring-brand"
        >
          <ThemeSwatch theme={theme} />
          <span className="flex h-5 items-center justify-between gap-2 px-0.5 text-sm font-medium">
            <span className="truncate">{theme.label}</span>
            <RadioGroup.Indicator>
              <Icon name="check" className="size-4 text-brand" />
            </RadioGroup.Indicator>
          </span>
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}

function CustomColors({
  palette,
  onChange,
}: {
  palette: CustomPalette;
  onChange: (palette: CustomPalette) => void;
}) {
  return (
    <SectionCard
      title="Custom colors"
      description="Pick any color. Check that the text stays readable in the preview."
    >
      <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {CUSTOM_PALETTE_FIELDS.map(({ key, label }) => (
          <label key={key} className="flex min-h-9 items-center gap-3 text-sm max-md:min-h-11">
            <input
              type="color"
              name={key}
              value={palette[key]}
              onChange={(e) => onChange({ ...palette, [key]: e.target.value })}
              aria-label={label}
              className="size-9 shrink-0 cursor-pointer rounded-sm border border-input bg-transparent p-1 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-color-swatch]:rounded-xs [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0"
            />
            <span className="mr-auto font-medium">{label}</span>
            <span className="text-small text-muted-foreground tabular-nums uppercase">
              {palette[key]}
            </span>
          </label>
        ))}
      </div>
    </SectionCard>
  );
}

function Choice<T extends string>({
  label,
  ...props
}: {
  label: string;
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  const id = useId();

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span id={id} className="text-sm font-medium">
        {label}
      </span>
      <SegmentedControl aria-labelledby={id} {...props} />
    </div>
  );
}

const FONT_CHOICES = FONT_OPTIONS.map(({ id, label }) => ({ value: id, label }));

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
  const [state, handleSubmit, isPending] = useFormAction(updateTheme);
  const formId = useId(); // the save button sits in the header, outside the form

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
          description="Changes show in the preview right away. Visitors see them after you save."
          actions={
            <>
              <PreviewButton profile={profile} />
              <Button type="submit" form={formId} disabled={isPending || unchanged}>
                {isPending && <Spinner />}
                Save changes
              </Button>
            </>
          }
        />
      }
      preview={{ ...preview, profile }}
    >
      <form id={formId} onSubmit={handleSubmit} className="flex flex-col gap-6">
        <input type="hidden" name="theme" value={selected} />
        <input type="hidden" name="buttonShape" value={shape} />
        <input type="hidden" name="buttonFill" value={fill} />
        <input type="hidden" name="font" value={fontId} />

        {state?.error && (
          <p role="alert" className="text-sm text-destructive">
            {state.error}
          </p>
        )}

        <SectionCard title="Theme">
          <ThemePicker custom={customTheme(palette)} value={selected} onChange={setSelected} />
        </SectionCard>

        {isCustom && <CustomColors palette={palette} onChange={setPalette} />}

        <SectionCard
          title="Buttons and font"
          description="Applies to every link button on your page."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Choice label="Shape" options={BUTTON_SHAPES} value={shape} onChange={setShape} />
            <Choice label="Fill" options={BUTTON_FILLS} value={fill} onChange={setFill} />
          </div>
          <Choice label="Font" options={FONT_CHOICES} value={fontId} onChange={setFontId} />
        </SectionCard>
      </form>
    </PreviewLayout>
  );
}
