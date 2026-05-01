# RevPilot 2.0

AI-powered Revenue Operations dashboard for B2B SaaS teams.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Build

```bash
npm run build   # outputs to dist/
npm run preview # serve the production build locally
```

## Deploy

The project is configured for one-click deploy on **Vercel** or **Netlify** — just connect the repo and both platforms will auto-detect the Vite setup.

For Vercel CLI:
```bash
npx vercel
```

## Stack

- React 18 + Vite 5
- CSS-in-JS (injected `<style>` tag inside the component)
- Google Fonts (Syne, DM Sans, JetBrains Mono)
