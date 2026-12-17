# DESIGN.md

The visual system of the portfolio, extracted from the Framer project export (`snapshot/tokens/`). Reference it before any change to the site so work stays on-brand.

## Foundations

- **Font family:** Inter - the only family in the project.
- **OpenType features:** `cv03`, `cv04`, `cv09`, `cv11`, `blwf` enabled on text presets (alternate a, g, l, single-storey a etc. - gives the geometric feel).
- **Palette:** near-monochrome with one blue accent.

## Color tokens (`snapshot/tokens/color-styles.json`)

| Token | Value | Role |
| --- | --- | --- |
| Charcoal | `rgb(17, 17, 19)` | Primary text, near-black surfaces |
| Paper | `rgb(247, 247, 249)` | Page background |
| Mist | `rgb(255, 255, 255)` | Cards, white surfaces |
| Muted | `rgb(107, 107, 115)` | Secondary text, body copy |
| Link accent | `#0099ff` | Link style "Link 2" |

## Type scale (`snapshot/tokens/presets.json`)

| Preset | Size | Weight | Tracking | Line height |
| --- | --- | --- | --- | --- |
| Display (h1) | 72px | 800 | -3px | 0.98em |
| Heading (h2) | 34px | 700 | -1.2px | 1.05em |
| (h3) | 26px | 700 | -0.04em | 1.4em |
| (h4) | 22px | 700 | -0.04em | 1.4em |
| (h5) | 18px | 700 | -0.04em | 1.4em |
| (h6) | - | 600 | -0.02em | 1.4em |
| Body | 17px | - | -0.1px | 1.55em |
| Small | 13px | 500 | 0 | 1.35em |
| Overline | 12px | 600 | 1.4px | - (uppercase) |

Paragraph spacing presets: 0px (Display), 20px (Body, Small, Overline), 40px (Headings).

## Components on canvas

`Service Card`, `Project Card`, `Mobile Navigation Drawer` - see `snapshot/components/`.

## Known detector findings

An Impeccable detector pass over the mirrored pages reports mainly `cramped-padding` (tight box padding in Framer's generated inline styles), `extreme-negative-tracking` (the Display preset at -3px) and one `overused-font` (Inter). Treat tracking on Display as intentional brand character; padding findings are worth reviewing page by page in CI.

## Notes

- Layouts are responsive breakpoints per page (see each page in `snapshot/pages/`).
- The site is rendered by Framer at runtime; `site/` is an archive of the published markup, not a hand-authored codebase.
