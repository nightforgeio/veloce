# Veloce - 3D Supercar Showroom

Interactive supercar showroom built with React 19, Vite 7, Tailwind CSS 4 and Three.js.

## Features
- 5-car showroom: Lamborghini Aventador LP 700-4, Ferrari 458 Italia, Porsche 911 GT3 RS (992), Nissan GT-R R35 NISMO, BMW M4 Competition
- Spec sheet per car (power, 0-100 km/h, top speed) plus full comparison table
- Favorites saved to localStorage
- Live 3D studio (Three.js + Draco compressed GLB models): orbit controls, zoom, auto-rotate, 6 paint finishes
- Keyboard navigation (arrow keys), fullscreen mode, mobile-first responsive layout

## Run
```bash
npm install
npm run dev
```
Build: `npm run build` (single-file output via vite-plugin-singlefile).

## Stack
React 19.2, TypeScript 5.9, Vite 7.3, Tailwind 4.1, Three.js 0.187

## 3D model credits (CC BY 4.0)
- Porsche GT3 RS - Black Snow (sketchfab.com/BlackSnow02)
- BMW M4 Competition M Package - SRT Performance (sketchfab.com/TheRealSRT)
- Additional models via github.com/senwong/cars-3d and the Three.js examples
