# TARAZ Brand Assets (نشان تراز)

Canonical source of truth for the TARAZ identity. The runtime copies under
`public/brand/` must stay **byte-identical** to the files here — when you edit
a mark here, copy it over (the design-system view links to `/brand/*.svg`).

## Files

| File | Use |
|---|---|
| `taraz-mark.svg` | Full color — light surfaces (Taraz Teal frame, Ink 14% datum grid, Datum Amber point) |
| `taraz-mark-mono.svg` | Monochrome Ink — print, engraving, single-ink documents |
| `taraz-mark-inverse.svg` | Dark surfaces — paper frame + Datum Amber point (amber constant in all variants) |
| `public/brand/taraz-icon.svg` | Favicon / app icon plate (Teal plate, grid, amber point) — also at `src/app/icon.svg` (Next.js convention) |

## Rules

1. **Datum Point discipline** — the amber square is the single signal mark of
   the identity. On any screen, signal usage stays ≤5% of surface area: one
   active/landmark item, never body decoration.
2. **Clear space** — keep ≥25% of the mark's width free on every side.
3. **Minimum size** — 24px for the framed mark; the icon plate reads to 16px.
4. **Never** recolor the amber point, rotate the mark, or place the full-color
   mark on amber/teal surfaces (use `taraz-mark-inverse.svg` on dark, mono on
   single-ink).
5. **Wordmark** — the wordmark is typographic: «تراز» in Vazirmatn weight 900
   (rendered in-app from the loaded fontsource files, no outline lockup in
   repo). Latin annotation "TARAZ" uses the same family, weight 700, when a
   bilingual lockup is required.
6. **Raster policy** — SVG-only in-repo (D-009). PNG rasters (OG image,
   apple-touch-icon, store icons) are generated at deploy time from these
   sources; `og-template.svg` in this folder is the OG card source.

## OG card

`og-template.svg` (1200×630) is the social-card template: datum grid on
paper background, white card, mark + Persian title, teal band with the three
trust phrases. Rasterize with Vazirmatn installed.
