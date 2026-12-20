# DESKORA — Asset Licenses & Complexity Budget (`docs/ASSET_LICENSES.md`)

- **Updated:** 2026-12-19
- **Policy:** 100% original procedural 3D assets, original generated studio photography (Nano Banana), and verified free Unsplash License photographs stored locally inside `public/images/`. Zero watermarked images, zero Unsplash+ paid assets, zero copyrighted brand logos.

## 1. Software, Icon & Typography Assets

| Asset | Source | License | Attribution Required? | Usage |
| --- | --- | --- | --- | --- |
| UI Icons | `lucide-react@1.94.0` | ISC | Notice retained in `node_modules` | Navigation, editor toolbar, controls |
| Editorial Fonts | `Plus Jakarta Sans`, `Fraunces`, `JetBrains Mono` via `next/font/google` | SIL OFL 1.1 | Bundled automatically by Next.js | Headings, body copy, specs |
| 3D Engine | `three@0.187.0`, `@react-three/fiber@9.8.2`, `@react-three/drei@10.7.9` | MIT | Notice retained | DESKORA Studio 3D viewport |

## 2. 2D Photographic Assets (40 Local `.jpg` Files)

### Original Studio Photography (Generated via Nano Banana — 13 images)
- **Inspiration / Hero (6):** `hero-editorial.jpg`, `student-compact-study.jpg`, `developer-focus-rig.jpg`, `creator-desk-studio.jpg`, `remote-employee-calm-office.jpg`, `architect-drafting-studio.jpg`
- **Products (7):** `sora-standard-desk.jpg`, `vera-standing-desk.jpg`, `forma-minimal-chair.jpg`, `clearview-24-ips-display.jpg`, `dual-desk-monitor-arm.jpg`, `lift-aluminum-laptop-stand.jpg`, `ridge-walnut-riser-stand.jpg`

### Verified Free Stock Photography (Unsplash License — 27 images)
Free for commercial and non-commercial use under the [Unsplash License](https://unsplash.com/license) (no attribution legally required, recorded here for provenance):
- **Inspiration (4):**
  - `video-editor-timeline-studio.jpg` (`images.unsplash.com/photo-1587831990711-23ca6441447b`)
  - `designer-warm-atelier.jpg` (`images.unsplash.com/photo-1692355120825-14962a0c33dd`)
  - `gamer-dark-corner.jpg` (`images.unsplash.com/photo-1755436613066-066d20f6445a`)
  - `founder-executive-office.jpg` (`images.unsplash.com/photo-1742198865450-cf9ce4335a33`)
- **Products (23):**
  - `kono-compact-desk.jpg` (`photo-1593642632559-0c6d3fc62b89`)
  - `nord-l-corner-desk.jpg` (`photo-1620607845876-214068622f8c`)
  - `arc-task-chair.jpg` (`photo-1681418659069-eef28d44aeab`)
  - `clearview-27-qhd-display.jpg` (`photo-1594636797501-ef436e157819`)
  - `horizon-34-ultrawide-display.jpg` (`photo-1754663892533-6fdb748f25ad`)
  - `pivot-single-monitor-arm.jpg` (`photo-1646596540191-2add2a426290`)
  - `tactile-tkl-keyboard.jpg` (`photo-1604964432806-254d07c11f32`)
  - `quiet-full-size-keyboard.jpg` (`photo-1587829741301-dc798b83add3`)
  - `contoured-wireless-mouse.jpg` (`photo-1770479592099-464241a3ad3a`)
  - `compact-travel-mouse.jpg` (`photo-1631749352020-b8ce2d86727e`)
  - `studio-headphones.jpg` (`photo-1546435770-a3e426bf472b`)
  - `nearfield-desk-speakers.jpg` (`photo-1673252096300-41e82f9f6b1a`)
  - `broadcast-boom-microphone.jpg` (`photo-1478737270239-2f02b77fc618`)
  - `draftsman-architect-lamp.jpg` (`photo-1751200065687-a126e7c304da`)
  - `beam-monitor-light-bar.jpg` (`photo-1700709677773-14b0aa53ed3b`)
  - `halo-ambient-desk-lamp.jpg` (`photo-1508705854614-be8c5cfdf17e`)
  - `timber-monitor-shelf.jpg` (`photo-1700451761309-656bd9439443`)
  - `modular-wall-pegboard.jpg` (`photo-1782383872075-1493f3162e4e`)
  - `tall-4-tier-bookcase.jpg` (`photo-1758279746549-d24f3784879d`)
  - `felt-desk-mat-pen-kit.jpg` (`photo-1598620617377-3bfb505b4384`)
  - `ceramic-monstera-plant.jpg` (`photo-1794336492141-a5cb07413ee7`)
  - `trailing-pothos-plant.jpg` (`photo-1749703935886-e2bddcbcaa7e`)
  - `under-desk-cable-tray.jpg` (`photo-1760348213270-7cd00b8c3405`)

## 3. Brand Mark & 3D Procedural Models
- `public/images/brand/deskora-mark.svg` — Original geometric SVG owned by DESKORA.
- Procedural 3D models (`src/features/workspace-studio/objects/ProceduralAsset.tsx`) — 100% original TypeScript Three.js geometry in metric units (`1 unit = 1 meter`), `< 120,000` triangles total scene budget.
