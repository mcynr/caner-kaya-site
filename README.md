# Mina — 3D Creator

Portfolio landing page with a living WebGL portrait. React 18, TypeScript, Tailwind CSS 3, Framer Motion 12, Vite 5.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

- `src/sections/` — Hero, Marquee, About, Services, Projects
- `src/components/` — FadeIn, ContactButton, LiveProjectButton, AnimatedText, Magnet, LivingPortrait
- `src/engine/living-portrait.js` — the portrait engine, kept verbatim; `LivingPortrait.tsx` appends it to the end of `<body>` after React renders the markup it drives.
