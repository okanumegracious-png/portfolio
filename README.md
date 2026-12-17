# Portfolio

Source archive of my portfolio, made with Framer.

**Live site:** https://thatguygracious.framer.website
**Framer project:** Portfolio (`FlHynFzngkeiuFvISzEW`)

## What's inside

| Folder | Contents |
| --- | --- |
| `site/` | Mirror of the published site: HTML for every route plus the CSS/JS it references. Same-origin paths are preserved; Framer CDN assets are archived under `site/_external/`. Heavy media is excluded from git - re-fetch with `scripts/mirror.mjs`. |
| `snapshot/` | The Framer project tree exported as JSON, one file per scope: `pages/`, `components/`, `cms/`, `tokens/`, plus `design-page.json` and `layout-template.json`. |
| `code/` | Code files from the Framer project (`Examples.tsx`). |
| `scripts/` | Export tooling (see below). |
| `PRODUCT.md` | What the site is for, who it serves, and its constraints. |
| `DESIGN.md` | The visual system: color tokens, type scale, component inventory. |

## Automation

Two GitHub Actions workflows keep the archive honest:

- **Design check** (`.github/workflows/design-check.yml`) - runs [Impeccable](https://impeccable.style)'s design detector over the mirrored HTML pages and uploads the findings as SARIF to GitHub code scanning (Security → Code scanning). Findings appear inline on the changed lines.
- **Repo check** (`.github/workflows/repo-check.yml`) - validates that every snapshot file parses as a Framer node and that the required docs exist (`node scripts/validate.mjs`).

Code scanning must be enabled once in the repo settings for the SARIF upload to be shown.

## Local tooling

Run from the folder that contains this repo:

```sh
node portfolio/scripts/mirror.mjs              # re-download the published site into portfolio/site/
node portfolio/scripts/validate.mjs            # validate snapshot JSON + required docs (from repo root: node scripts/validate.mjs)
node portfolio/scripts/decode-tool-output.mjs <tool-output-file>
```

`decode-tool-output.mjs` decodes the gzipped snapshot payloads produced by the Framer MCP export (each tool output file holds `{ id: base64(gzip(JSON)) }` entries and is written into `snapshot/`).

## Refreshing the export

1. Connect the Framer MCP in OpenCode (`opencode mcp add framer --url https://mcp.framer.com/mcp`) and authorize with your Framer account.
2. In a session with Framer tools, serialize each project scope with `api.tree.serialize(<node>, { depth: 1000 })` inside the `exec` tool, gzip + base64 it, and decode the tool output with `scripts/decode-tool-output.mjs`.
3. Mirror the published site with `scripts/mirror.mjs` (restricted to the site origin and `framerusercontent.com`).

## License

© Okanu Gracious. All rights reserved.
