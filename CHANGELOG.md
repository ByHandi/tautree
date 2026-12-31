# Changelog

All notable changes are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Add user-visible changes under `## [Unreleased]` in the same PR that makes them (PRs target `dev`).
Leave out internal refactors, CI, and tooling changes.

When a milestone is complete, release it (details in
[CONTRIBUTING.md](./CONTRIBUTING.md#releasing)):

1. On `dev`, rename `[Unreleased]` to `[X.Y.Z] - YYYY-MM-DD` and add a fresh `[Unreleased]` above it.
2. Merge the release PR `dev` → `main`.
3. Push the tag `vX.Y.Z` on `main`. The Release workflow runs CI and publishes the GitHub Release
   with that version's section as its notes.

## [Unreleased]

## [0.7.0] - 2026-12-31

The rest of the redesign: public pages, the share sheet, the landing page, sign-in, and onboarding
now match the dashboard from 0.6.0, and the preset themes have readable colors.

Upgrading: rebuild the image and redeploy. There are no database migrations, new environment
variables, or Docker Compose changes. Public pages that use a preset theme change color, so tell
the people on your instance if that matters to them.

### Changed

- New colors for the preset page themes, so text and buttons are readable in all of them. **Pages
  that use a preset change color after you upgrade**, Sunset, Ocean, and Forest the most: Sunset and
  Ocean now have dark text, and all three have light, solid buttons. Saved custom colors stay the
  same.
- The theme of a public page fills the whole window on wide screens, not only the middle column.
  Header labels are larger and no longer in capitals, long link titles wrap instead of being cut
  off, and social icons are easier to tap and have names for screen readers.
- Sharing a page opens as a sheet from the bottom on phones, with a larger QR code and the full
  address.
- A new landing page that shows what you get: sample pages in different themes, a group of links,
  and a clicks chart, all drawn with your instance's own address.
- Sign-in, onboarding, and the not-found and error pages share one simple layout. The email and
  username fields have labels, their errors are read out by screen readers, and an invalid email
  address stays in its field. Onboarding now says that the username can't be changed later; it used
  to say the opposite.
- New screenshots in the README, including a public page and the dashboard on a phone.

### Security

- Email addresses no longer end up in the server logs when a sign-in email can't be sent.

## [0.6.0] - 2026-12-30

A redesigned dashboard that works well on phones, with a live preview of your page, and visitors can
now save a creator as a phone contact. This release also fixes a security issue in the admin pages,
so upgrading is recommended if other people have an account on your instance.

Upgrading: back up the database, then rebuild the image and redeploy. There are two database
migrations. One adds the contact card columns, the other an empty `custom_domains` table for a
feature that isn't available yet. They run automatically on startup and aren't reverted if you roll
back. There are no new environment variables or Docker Compose changes. Versions 0.4.0 and 0.5.0
were never released.

### Added

- Live preview of your public page next to Dashboard, Links, Appearance, and Settings on wide
  screens. On Appearance it follows your choices before you save them, and a Preview button opens it
  full screen on phones. Looking at the preview never counts as a view or a click.
- "Save contact" button on the public page that downloads a vCard (`.vcf`) with the owner's name,
  bio, profile link, and optional phone, public email, organization, and job title. It's opt-in
  from the new Contact card section on the Settings page. The contact details are only served by
  the download (`/api/vcard/<username>`), never included in the page itself.

### Changed

- New colors, type scale, and corner radius across the app, in light and dark mode. Text, field
  outlines, and the keyboard focus ring now have enough contrast to read on every background.
- The app font is now Onest instead of Inter. Public pages that use the "Sans" font change with it.
- Buttons, fields, switches, badges, dialogs, and notifications look and behave the same on every
  screen. Selected options and switches use a readable green, delete buttons are solid red, and
  controls are at least 44px tall on phones.
- Option pickers (link type, button shape and fill, font) can be changed with the arrow keys and
  tell screen readers which option is selected.
- New navigation. On phones, the five dashboard pages are tabs at the bottom of the screen instead
  of a hidden menu. The account button opens a menu with the dashboard theme (light, dark, or same
  as the system) and sign out, and Moderation sits in the same layout as the rest of the app.
- The Analytics page is easier to read. The chart has a scale, dates, and a tooltip that works with
  the mouse, touch, and the keyboard, and top sources show names instead of addresses, with all
  addresses of a platform added up (`l.instagram.com` and `instagram.com` are both Instagram).
- Moderation works on phones: users are listed without scrolling sideways, with their actions in a
  menu. A user's page can suspend and delete the account, and every confirmation names what will be
  deleted.
- The Links page shows which links belong to which header, with an icon for every link and a clear
  label for its status. Scheduled links say when they go live, "Add header" is one click, and on
  phones editing and deleting moved to a menu.
- Adding and editing links opens as a sheet from the bottom on phones, with its buttons always in
  reach. Deleting a link says which one and how many clicks go with it.
- The dashboard starts with your page's address and buttons to copy it, share it, or download its QR
  code, followed by your most clicked links. "Total links" no longer counts headers.
- On the Appearance page, "Save changes" stays at the top, and themes can be picked with the arrow
  keys. The live preview replaces the sample buttons.
- Settings is split into clear sections for your profile, social icons, and contact card, each with
  its own save button.

### Fixed

- The link form, your profile, and new social icons keep what you typed when they can't be saved.
- Saving, adding, or deleting something no longer sometimes gets stuck on the loading spinner. The
  change was saved, but the page didn't show it until you clicked or typed something else.
- The bars in the "Clicks per day" chart on the Analytics page now match each day's clicks. Every
  day with clicks was drawn as the same thin line.
- Analytics days no longer shift by one when the server or your browser isn't in UTC. The Docker
  image runs in UTC, so its charts were right already.

### Security

- The admin pages now check for the admin role themselves instead of relying on the layout around
  them. Upgrading is recommended if other people have an account on your instance.
- Upgraded Next.js to 15.5.31, which fixes several high-severity advisories. For self-hosted
  instances these are mostly denial of service through image optimization and streaming responses.
- Upgraded the transitive dependency `cross-spawn` to 7.1.2, fixing a critical command injection
  advisory that only affects Windows.

## [0.3.1] - 2026-10-30

Security patch. Upgrading: rebuild the image and redeploy. There are no database migrations, new
environment variables, or Docker Compose changes.

### Changed

- Updated runtime dependencies to their latest minor and patch versions, including React 19.3.1,
  Radix UI 1.8, Base UI 1.9, and the lucide icon set.

### Security

- Upgraded `nodemailer` (magic-link sign-in emails) from 7 to 10.2.1, fixing its high-severity
  advisories, which were also reported through Auth.js (`next-auth`, `@auth/core`,
  `@auth/prisma-adapter`). Auth.js still lists nodemailer 7–8 as supported; magic-link sign-in
  was tested with 10.2.1. The remaining known advisory is the PostCSS copy bundled with
  Next.js 15 (build time only; fixed in Next.js 16).

## [0.3.0] - 2026-10-30

No changes to the app itself. This release automates releases (a tag now publishes the GitHub
Release from this changelog) and adds monthly dependency updates.

Upgrading: nothing to do. The Docker image now pins its Node base image to 24.22.2 (the same
version `24-alpine` resolves to today) instead of following `24-alpine`, so a rebuild is optional.
There are no database migrations or environment variable changes.

## [0.2.0] - 2026-10-30

No changes to the app itself. This release ships the development workflow: hardened CI
(formatting, dependency audit, Docker build checks, weekly runs), guidelines for AI coding
assistants (`AGENTS.md`, `CLAUDE.md`), and issue templates for feature proposals and bug reports.

Upgrading: nothing to do. There are no app, database, environment variable, or Docker changes, so
a running instance doesn't need a rebuild.

## [0.1.1] - 2026-10-29

Security patch. Upgrading: rebuild the image and redeploy. There are no database migrations, new
environment variables, or Docker Compose changes.

### Changed

- Local development now requires Node 24, matching CI and the Docker image (the docs previously
  said Node 20+).

### Security

- Upgraded Next.js from 15.5.19 to 15.5.28, fixing critical advisories including remote code
  execution in the Image Optimization API, server-side request forgery in Server Actions, and
  cache poisoning of SSG/ISR pages. Rebuild and redeploy self-hosted instances.
- Updated vulnerable transitive dependencies (including `proxy-addr`, `fast-uri`, `ip-address`,
  and `sharp`) and Prisma to 7.10.1.
- Known remaining advisories: `@auth/core` (Auth.js) and `nodemailer` 7, which `next-auth` still
  requires (no upstream fix yet), and the PostCSS copy bundled with Next.js 15 (used only at build
  time on the project's own CSS; fixed in Next.js 16).

## [0.1.0] - 2026-07-09

First public, open-source release: a self-hostable Linktree alternative where every user gets one
public page (`your-domain.com/username`) managed from a personal dashboard.

### Added

- Public profile page `/[username]`: mobile-first, shows only active links in the user's order,
  dynamic Open Graph image and SEO metadata, 404 page for unknown usernames.
- Sign-in with Auth.js v5 (Google OAuth and email magic link), username onboarding with a live
  availability check, and profile editing (name, bio, avatar).
- Link management in the dashboard: create, edit, delete, active toggle, and drag-and-drop
  reordering.
- Link types: regular links, headers/dividers to group links into sections, and inline YouTube
  and Spotify embeds.
- Link scheduling with optional start and end dates; scheduled and expired links are hidden from
  the public page and their redirects.
- Custom link thumbnails (downscaled in the browser, validated and size-capped on the server) and
  a featured link pinned to the top of the public page.
- Automatic social platform icons on link buttons (17 platforms) and a social icon row in the
  profile header.
- Appearance settings: 6 preset themes plus a custom color palette, font picker (Sans, Serif, Mono,
  Rounded), and button shape and fill variants, all with a live preview.
- Share button on the public page (copy link, native share, QR code) and a downloadable profile
  QR code in the dashboard.
- Analytics: total clicks, 30-day click trend, profile views with top sources and device
  breakdown, custom date range, and CSV export. Tracking is privacy-friendly: no IP addresses,
  cookies, or user-agent fingerprints are stored.
- Admin panel at `/admin`: list and search users, suspend users, delete links and users. The
  first admin is seeded from `ADMIN_EMAIL`. Suspended profiles are hidden from the public page,
  Open Graph image, and link redirects.
- `robots.txt` and `sitemap.xml` listing public, non-suspended profiles.
- Self-hosting with Docker (multi-stage build, standalone output) and Docker Compose against a
  host-resident PostgreSQL; database migrations and the admin seed run on container startup.
  Configured through `DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_APP_URL`, the Google and email
  provider variables, and `ADMIN_EMAIL` (see `.env.example`).

### Security

- Rate limiting on the click redirect, profile view, and username availability endpoints (in
  memory, per container).
- URL validation for links and hex-only validation for custom theme colors; thumbnails reject SVG
  and non-image data.

[Unreleased]: https://github.com/ByHandi/tautree/compare/v0.7.0...dev
[0.7.0]: https://github.com/ByHandi/tautree/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/ByHandi/tautree/compare/v0.3.1...v0.6.0
[0.3.1]: https://github.com/ByHandi/tautree/compare/v0.3.0...v0.3.1
[0.3.0]: https://github.com/ByHandi/tautree/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/ByHandi/tautree/compare/v0.1.1...v0.2.0
[0.1.1]: https://github.com/ByHandi/tautree/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/ByHandi/tautree/releases/tag/v0.1.0
