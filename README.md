# Dr. Medico: Physiology Platformer

A 2D side-scrolling, 3D-stylized platformer built with **React**, **TypeScript**, **Three.js**, and **Tailwind CSS**. Guide Dr. Medico across a 6-stage medical campus, unlock branching shortcuts on a 3D Overworld Map, answer Anatomy & Physiology `?` Bio-Block quizzes with real power-up stakes, and tune live physics in the Dev Tweaks panel.

## Highlights

- **3D Overworld Campus Map**: Walk between locked, unlocked, and cleared nodes; equip saved power-ups; and unlock secret shortcuts discovered inside levels.
- **6 Distinct Stages**:
  1. **1-1 — Main Hospital Atrium & ER**: Tiled corridors, rolling gurneys, spring mattresses, and *Staphylococcus* walkers.
  2. **1-2 — GI Tract & Plumbing Sub-Basement**: Peristaltic contracting tunnels, acid-reflux pits, and destructible plaque blocks.
  3. **1-3 — Respiratory Alveoli & Vent Shafts**: Floating bronchial platforms, upward air currents, and bouncing Phages.
  4. **1-4 — Cryogenic Organ Bank & Blood Vault**: Low-friction frosted floors, swinging frozen plasma bags, and falling icicles.
  5. **1-5 — Neurology & Sleep Lab**: Phantom optical-illusion walls, synapse switch bridges, and gaze-shy Prions.
  6. **1-6 — Oncology Core & Radiation Reactor**: Sweeping laser-therapy beams, mutagenic fire-bars, rising bio-sludge, and the **Carcinoma Prime** boss encounter.
- **6 `?` Bio-Block Quiz Power-Up Pairs**: Preview Win vs. Loss stakes before answering physiology questions to earn *Epinephrine Auto-Injector*, *Defibrillator Paddles*, *Antibiotic Cannon*, *Hemoglobin Oxygen Tank*, *Platelet Clot Shield*, or *Osteoblast Calcium Armor*.
- **Procedural Audio & Visuals**: Canvas-generated PBR materials, soft shadows, articulated character animation, crouch-dodgeable flying pathogens, and synthesized Web Audio SFX/chiptune music.

## Controls

| Action | Keys |
| --- | --- |
| Move Left / Right | `A` / `D` or `Left` / `Right` |
| Jump / Double-Jump / Glide | `Space`, `W`, or `Up` |
| Crouch / Dodge / Ground-Pound | `S` or `Down` |
| Fire / Power-Up Action | `F` or `Shift` |
| Overworld Navigation & Enter Stage | `WASD` / `Arrows` + `Enter` or `Space` |

## Getting Started

### Prerequisites

- **Node.js 22 LTS** (see `.nvmrc`; Node 20+ recommended)
- **npm** (or **Bun**)

> **Note:** This application runs 100% client-side in the browser. No API keys or `.env` configuration are required to run or play locally.

### Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server (http://localhost:3000)
npm run dev
```

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server on port `3000` |
| `npm run lint` | Run TypeScript typechecking (`tsc --noEmit`) |
| `npm run build` | Build the production bundle to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run clean` | Remove build output (`dist/`) |

## GitHub Workflows

- **CI (`.github/workflows/ci.yml`)**: Automatically runs `npm run lint` and `npm run build` on every push and pull request to `main`/`master`, and uploads the compiled `dist` bundle as a workflow artifact.
- **Deploy to GitHub Pages (`.github/workflows/deploy-pages.yml`)**: Builds with the repository base path and deploys `./dist` to GitHub Pages on pushes to `main` or manual dispatch.
  - To enable live hosting, open your repository **Settings → Pages** and set **Source** to **GitHub Actions**.

## License

Licensed under the [Apache License 2.0](./LICENSE).
