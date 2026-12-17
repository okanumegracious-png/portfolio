# Portfolio

Source snapshot of my portfolio, made with Framer.

- **Live site:** https://thatguygracious.framer.website
- **Framer project:** Portfolio (`FlHynFzngkeiuFvISzEW`)

## Contents

| Folder | What it is |
| --- | --- |
| `site/` | Mirror of the published site: HTML for every route, plus the JS/CSS chunks, fonts and images it references. Absolute URLs are kept as-is; same-origin assets keep their original paths, so `site/` can be served as the site root. Assets from Framer's CDN are archived under `site/_external/`. |
| `snapshot/` | JSON snapshot of the Framer project tree, one file per page/component/collection (serialized with the Framer MCP API). |
| `code/` | Code files from the Framer project. |

## Snapshot files

- `snapshot/pages/…` – one file per web page (`home`, `work/*`, `archive`)
- `snapshot/components/…` – canvas components (Service Card, Project Card, Mobile Navigation Drawer)
- `snapshot/cms/…` – CMS collections (Articles, Categories, Works & Collateral)
- `snapshot/design-page.json`, `snapshot/layout-template.json` – design page and layout template

## Tools

- `mirror.mjs` – downloads the published site into `site/`
- `decode-tool-output.mjs` – decodes the gzipped snapshot payloads into `snapshot/`

Exported on 2026-12-16.
