import QRCode from "qrcode";

import { SAMPLE_CLICKS, SAMPLE_GROUP, SAMPLE_SOURCES } from "./samples";

import { Branch } from "@/components/branch";
import { ChartBars, ChartScale, DateLabels } from "@/components/chart-parts";
import { LinkIcon } from "@/components/link-icon";
import { EmbedPlaceholder } from "@/components/profile-view";
import { ThemeSwatch } from "@/components/theme-swatch";
import { Badge } from "@/components/ui/badge";
import { BarRow } from "@/components/ui/bar-row";
import { axisSteps } from "@/lib/analytics";
import { displayUrl } from "@/lib/links";
import { APP_DOMAIN, APP_URL } from "@/lib/site";
import { THEMES, THEME_LIST } from "@/lib/themes";
import { cn } from "@/lib/utils";

/** Text next to a visual. The visual only illustrates the text, so screen readers skip it. */
function Showcase({
  title,
  children,
  visual,
  visualFirst = false,
}: {
  title: string;
  children: React.ReactNode;
  visual: React.ReactNode;
  visualFirst?: boolean;
}) {
  return (
    <section
      className={cn(
        "mx-auto grid w-full max-w-6xl items-center gap-8 px-5 py-12 md:gap-16 md:px-8 md:py-16",
        visualFirst ? "md:grid-cols-[3fr_2fr]" : "md:grid-cols-[2fr_3fr]",
      )}
    >
      <div className={cn("flex flex-col gap-3", visualFirst && "md:order-last")}>
        <h2 className="text-3xl font-semibold tracking-tight text-balance">{title}</h2>
        <p className="max-w-prose text-lg text-pretty text-muted-foreground">{children}</p>
      </div>
      <div aria-hidden inert className="min-w-0">
        {visual}
      </div>
    </section>
  );
}

function LinkGroup() {
  return (
    <div className="flex flex-col">
      <div className="relative flex h-11 items-center gap-2 pl-7">
        <span className="absolute left-1 size-2.5 rounded-full bg-brand" />
        <span className="absolute bottom-0 left-2 h-[1.0625rem] border-l-2 border-input" />
        <span className="truncate pl-2 text-base font-semibold">{SAMPLE_GROUP.title}</span>
        <span className="shrink-0 text-small text-muted-foreground">
          {SAMPLE_GROUP.links.length} links
        </span>
      </div>
      {SAMPLE_GROUP.links.map((link, index) => (
        <div key={link.title} className="relative pt-2 pl-7">
          <Branch isLast={index === SAMPLE_GROUP.links.length - 1} />
          <div className="relative flex min-h-16 items-center gap-3 rounded-lg border bg-card p-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted">
              <LinkIcon link={link} className="size-4.5" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm font-medium">{link.title}</span>
              <span className="truncate text-small text-muted-foreground">
                {displayUrl(link.url)}
              </span>
            </span>
            {link.note && <Badge tone="warning">{link.note}</Badge>}
          </div>
        </div>
      ))}
    </div>
  );
}

function ClicksSample() {
  const steps = axisSteps(Math.max(...SAMPLE_CLICKS.map((d) => d.count)));
  const total = SAMPLE_SOURCES.reduce((sum, source) => sum + source.value, 0);

  return (
    <div className="flex flex-col gap-6 rounded-lg border bg-card p-4 md:p-6">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 pt-2">
        <ChartScale steps={steps} />
        <div className="relative h-50">
          <ChartBars data={SAMPLE_CLICKS} steps={steps} />
        </div>
        <div className="col-start-2">
          <DateLabels data={SAMPLE_CLICKS} max={4} />
        </div>
      </div>
      <ul className="grid gap-4 sm:grid-cols-3">
        {SAMPLE_SOURCES.map(({ label, value }) => (
          <BarRow key={label} label={label} value={value} share={value / total} />
        ))}
      </ul>
    </div>
  );
}

const visualBox = "flex h-52 flex-col justify-center overflow-hidden rounded-lg border bg-card p-4";

function ThemeSamples() {
  return (
    <div className={cn(visualBox, "grid grid-cols-3 content-center gap-3")}>
      {THEME_LIST.map((theme) => (
        <ThemeSwatch key={theme.id} theme={theme} />
      ))}
    </div>
  );
}

function EmbedSample() {
  return (
    <div className={visualBox}>
      <EmbedPlaceholder
        embed={{ provider: "youtube", src: "" }}
        title="Studio tour"
        theme={THEMES.ocean}
        borderRadius="0.75rem"
      />
    </div>
  );
}

async function ShareSample() {
  const svg = await QRCode.toString(APP_URL, {
    type: "svg",
    margin: 0,
    color: { dark: "#0f172a", light: "#ffffff" },
  });

  return (
    <div className={cn(visualBox, "items-center gap-3")}>
      <span className="rounded-md border bg-white p-2.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`}
          alt=""
          width={104}
          height={104}
        />
      </span>
      <span className="max-w-full truncate text-sm font-medium">{APP_DOMAIN}</span>
    </div>
  );
}

const highlights = [
  {
    title: "Make it yours",
    text: "Start from six themes or pick your own colors, then choose a font and a button style.",
    visual: <ThemeSamples />,
  },
  {
    title: "Embed media inline",
    text: "YouTube videos and Spotify tracks play on your page, without sending visitors away.",
    visual: <EmbedSample />,
  },
  {
    title: "Share in a tap",
    text: "Every page has a share button and a QR code, ready for a bio, a poster, or a counter.",
    visual: <ShareSample />,
  },
];

export function Features() {
  return (
    <>
      <Showcase title="Links, your way" visual={<LinkGroup />}>
        Group links under headers, drag them into order, and pin the one that matters most. Schedule
        a link and it shows up, or disappears, on time.
      </Showcase>

      <Showcase title="Know what works" visual={<ClicksSample />} visualFirst>
        See clicks per day, top sources, and devices, and export it all as CSV. Visitors aren’t
        tracked with cookies or IP addresses.
      </Showcase>

      <section className="mx-auto grid w-full max-w-6xl gap-x-6 gap-y-12 px-5 py-12 md:grid-cols-3 md:px-8 md:py-16">
        {highlights.map(({ title, text, visual }) => (
          <div key={title} className="flex flex-col gap-5">
            <div aria-hidden inert>
              {visual}
            </div>
            <div className="flex flex-col gap-1.5">
              <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
              <p className="text-pretty text-muted-foreground">{text}</p>
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
