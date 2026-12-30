# Aquavelle Website (`AquavelleFoundation/Aquavelle-Website`)

Official public Brand & Landing Showcase Website for **Aquavelle** (`dev.aquavelle.in`) — **For the living world.**

Built on **Next.js `16.5.3` (`output: 'standalone'`)**, React 19, and Tailwind CSS v4 in Aquavelle **Frosted Aqua Glassmorphism**, calibrated to WCAG 2.1 AA/AAA across Dark Obsidian and Light Alabaster appearances with zero cloud lock-in, zero embedded web application runtime, and zero tracking scripts.

## Architecture & Repository Boundary

- **Public Showcase Only (`AquavelleFoundation/Aquavelle-Website`, Apache-2.0):** Introduces Aquavelle's eight local-first ecosystem areas, six canonical living habitats (`public/welcome/*.png`), native desktop/mobile/wrist platform support, and post-quantum security posture (`NSA CNSA 2.0`).
- **Strictly Air-Gapped from Product Runtime & Private Servers:** No authentication routes (`/auth/*`), no session/draft APIs, and no proprietary server code (`AquavelleFoundation/Aquavelle-Server`) reside here.
- **Canonical Design Generator Sync:** Design tokens (`src/styles/design-tokens.css`), welcome art (`public/welcome/`), and the vector brand mark (`public/brand/aquavelle-mark.svg`) are synchronized cleanly via `../Shared/scripts/generate-design.py --website-root .`.

## Local Development & Verification

```bash
npm install
npm run type-check
npm run lint
npm run build
npm test
```

## Container Deployment

```bash
docker build -t aquavelle-website .
docker run -p 3000:3000 aquavelle-website
```

Health probe endpoint: `GET /api/health` -> HTTP `200` `{"ok":true,"service":"aquavelle-website","version":"0.2.0"}` (`Cache-Control: no-store`).
