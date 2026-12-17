# PRODUCT.md

Product truth for the portfolio at https://thatguygracious.framer.website, archived in this repo.

## What this is

The personal portfolio of **Okanu Gracious**, a product designer. A Framer-built site with case-study pages for selected client work and an archive of smaller works and collateral.

## Who it is for

- Prospective clients evaluating whether Okanu can handle their product.
- Hiring managers and collaborators checking depth of work.
- Peers browsing the archive.

They arrive from a link or search, skim the work list, open one or two case studies, and decide whether to reach out.

## What it must do

1. Present selected work as readable case studies (`/work/*`: De Empirez, ProcureAI, PhaseOne, ASUSU ÌGBÒ, Sprout Organics, Xexapay, Vespera).
2. Keep an archive of smaller works and collateral (`/archive`).
3. Make contact obvious and low-friction.
4. Load fast and read well on a phone - the likely first device.

## Content and truth

Case studies describe real, shipped projects. Copy, metrics and claims belong to Okanu; never invent claims, clients or numbers. The CMS collections (Articles, Categories, Works & Collateral) are the source for list-like content.

## Constraints

- The site is hosted and rendered by Framer. This repo archives exports (`site/`, `snapshot/`, `code/`), it does not build a deployable app.
- The mirrored site is partial: heavy media is excluded from git and can be re-fetched with `scripts/mirror.mjs`.
- Design system is locked to the tokens in `DESIGN.md` (Inter, Charcoal/Paper/Mist/Muted) unless a redesign is explicitly requested.

## Voice

Follow the existing copy on the site. Direct, first person, no marketing fluff.
