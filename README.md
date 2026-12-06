# Smriti Sthal

An interactive 3D Granite Memorial Monument web application built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, and **Three.js**.

## Features

- **3D Granite Monument & Rural Village Scene**
  - Procedural veined dark granite and speckled grey granite textures.
  - Multi-tier plinth, three-step staircase, twin pillars (crenellated crown on left, beveled cap on right), bronze bollards, and wind-swaying catenary chains.
  - Surrounding landscape with instanced swaying grass, concrete bench with villagers, walking figures, grazing cattle, trees, village houses, dust motes / night fireflies, sky dome, starfield, and moon.
- **Customizable Plaques & Photo Uploads**
  - Edit engraved gold text (supports English, Telugu, Hindi, and other Unicode scripts) or upload custom images for the **Left Pillar**, **Right Pillar**, and **Center Photo Plaque**.
  - Toggle `Fit: Fill` (`cover`) vs `Fit: Full` (`contain`) on the Center Photo Plaque.
  - Click or tap directly on any 3D plaque to open the customization panel and highlight its card.
- **Day & Night Lighting**
  - Switch between **Day** and **Night View** (activating warm architectural uplights, glowing village windows, stars, moon, and fireflies).
  - Adjust the **Sun / Moon Angle** azimuth slider (`10°`–`170°`).
- **Camera Controls & Responsive UI**
  - Orbit, zoom, and toggle **Auto-Orbit**, or smoothly transition between 4 camera presets (`Exact Photo Angle`, `Front Elevation`, `Plaques & Crown`, `Village Overview`).
  - Responsive layout with a mobile bottom-sheet drawer, desktop floating glass panel, safe-area support, and adaptive portrait-mode camera FOV.

## Tech Stack

- [Next.js 15](https://nextjs.org/) (App Router)
- [React 19](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [Three.js](https://threejs.org/) (`OrbitControls`, `PCFSoftShadowMap`, `ACESFilmicToneMapping`)

## Project Structure

```text
src/
├── app/
│   ├── globals.css             # Tailwind CSS v4 & glassmorphism/responsive utilities
│   ├── layout.tsx              # Root layout, Google Fonts (Inter, Playfair Display, Great Vibes), viewport
│   └── page.tsx                # Home entry page
├── components/
│   ├── CameraDock.tsx          # Bottom camera preset selector
│   ├── MemorialExperience.tsx  # Client state coordinator
│   ├── MonumentCanvas.tsx      # Three.js scene, animation loop, raycasting & adaptive FOV
│   ├── SettingsPanel.tsx       # Lighting, sun/moon slider & plaque/photo customization drawer
│   └── TopBar.tsx              # Title badge, Day/Night, Auto-Orbit & Customize toggles
├── lib/three/
│   ├── environment.ts          # Ground, grass, villagers, cattle, trees, sky & lighting
│   ├── monument.ts             # Monument geometry, plaques, bollards & catenary chains
│   └── textures.ts             # Procedural granite, ground & plaque canvas textures
└── types/
    └── memorial.ts             # Shared TypeScript types, presets & initial state
```

## Getting Started

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Run the development server:**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

3. **Lint & build for production:**

   ```bash
   npm run lint
   npm run build
   npm run start
   ```
