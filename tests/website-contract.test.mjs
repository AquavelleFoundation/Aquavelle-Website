// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Aquavelle / Innvt contributors.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
const nextConfig = fs.readFileSync(path.join(rootDir, 'next.config.ts'), 'utf8');
const postcssConfig = fs.readFileSync(path.join(rootDir, 'postcss.config.mjs'), 'utf8');
const dockerfile = fs.readFileSync(path.join(rootDir, 'Dockerfile'), 'utf8');
const dockerignore = fs.readFileSync(path.join(rootDir, '.dockerignore'), 'utf8');
const layoutTsx = fs.readFileSync(path.join(rootDir, 'src', 'app', 'layout.tsx'), 'utf8');
const pageTsx = fs.readFileSync(path.join(rootDir, 'src', 'app', 'page.tsx'), 'utf8');
const css = fs.readFileSync(path.join(rootDir, 'src', 'app', 'globals.css'), 'utf8');
const healthRoute = fs.readFileSync(
  path.join(rootDir, 'src', 'app', 'api', 'health', 'route.ts'),
  'utf8'
);
const codeowners = fs.readFileSync(path.join(rootDir, '.github', 'CODEOWNERS'), 'utf8');
const licenseText = fs.readFileSync(path.join(rootDir, 'LICENSE'), 'utf8');
const securityMd = fs.readFileSync(path.join(rootDir, 'SECURITY.md'), 'utf8');
const gitignore = fs.readFileSync(path.join(rootDir, '.gitignore'), 'utf8');

function walkFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.next' || entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else out.push(full);
  }
  return out;
}

test('Next.js 16.5.3 standalone, Tailwind v4, OWASP headers, health route & Dockerfile match Innvt standard', () => {
  assert.equal(pkg.dependencies.next, '16.5.3');
  assert.equal(pkg.devDependencies['eslint-config-next'], '16.5.3');
  assert.equal(pkg.scripts.build, 'next build --webpack');
  assert.equal(pkg.license, 'Apache-2.0');
  assert.ok(pkg.devDependencies['@tailwindcss/postcss']);
  assert.ok(pkg.devDependencies.tailwindcss);

  assert.match(postcssConfig, /@tailwindcss\/postcss/);
  assert.match(nextConfig, /output:\s*'standalone'/);
  assert.match(nextConfig, /poweredByHeader:\s*false/);
  assert.match(nextConfig, /Content-Security-Policy/);
  assert.match(nextConfig, /X-Content-Type-Options/);
  assert.match(nextConfig, /Strict-Transport-Security/);

  assert.match(dockerfile, /FROM node:22-alpine AS base/);
  assert.match(dockerfile, /adduser --system --uid 1001 nextjs/);
  assert.match(dockerfile, /USER nextjs/);
  assert.match(dockerfile, /\/api\/health/);
  assert.match(dockerfile, /CMD \["node", "server\.js"\]/);
  assert.match(dockerfile, /dev\.aquavelle\.in/);
  assert.match(dockerignore, /\.next/);
  assert.match(dockerignore, /node_modules/);

  assert.match(healthRoute, /service:\s*'aquavelle-website'/);
  assert.match(healthRoute, /ok:\s*true/);
  assert.match(healthRoute, /'Cache-Control':\s*'no-store'/);

  assert.match(codeowners, /\*\s+@jirankurian/);
  assert.match(licenseText, /Apache License/);
  assert.match(securityMd, /NSA CNSA 2\.0/);
  assert.match(gitignore, /libava_mobile_ffi/);
});

test('Showcase UI preserves Frosted Aqua Glassmorphism, WCAG AA/AAA reduced transparency/motion, and zero web-app routes', () => {
  assert.match(css, /@import\s+"tailwindcss"/);
  assert.match(css, /@import\s+"\.\.\/styles\/design-tokens\.css"/);
  assert.match(css, /backdrop-filter:\s*blur\(24px\)/);
  assert.match(css, /prefers-reduced-transparency:\s*reduce/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);

  assert.match(layoutTsx, /\/brand\/aquavelle-mark\.svg/);
  assert.match(pageTsx, /<header\b/);
  assert.match(pageTsx, /<main\b/);
  assert.match(pageTsx, /<footer\b/);
  assert.match(pageTsx, /For the living world\./);

  // Zero product-app / auth / proxy routes
  for (const retired of ['account', 'activity', 'auth', 'login', 'register', 'inbox', 'projects', 'profile', 'market', 'community']) {
    assert.equal(
      fs.existsSync(path.join(rootDir, 'src', 'app', retired)),
      false,
      `Retired route still present: ${retired}`
    );
  }
  assert.equal(fs.existsSync(path.join(rootDir, 'src', 'app', 'api', 'platform')), false);
  assert.equal(fs.existsSync(path.join(rootDir, 'src', 'app', 'api', 'drafts')), false);

  // Zero fake download binaries, CDN scripts/fonts, or retired identifiers
  const bannedBrand = String.fromCharCode(106, 111, 118, 105, 116, 104);
  const bannedOrg = String.fromCharCode(73, 110, 110, 118, 116, 80, 114, 105, 118, 97, 116, 101);
  const bannedCorp = ['A0018', 'CYB'].join('-');
  for (const file of walkFiles(rootDir)) {
    if (!/\.(tsx?|mjs|css|json|md|yml|yaml)$/.test(file)) continue;
    const rel = path.relative(rootDir, file).split(path.sep).join('/');
    const text = fs.readFileSync(file, 'utf8');
    assert.doesNotMatch(text, new RegExp(bannedBrand, 'i'), `Legacy brand ref in ${file}`);
    assert.doesNotMatch(text, new RegExp(bannedOrg, 'i'), `Retired org ref in ${file}`);
    if (rel !== '.github/workflows/zero-leak-ci.yml') {
      assert.doesNotMatch(text, new RegExp(bannedCorp, 'i'), `Corporate handle ref in ${file}`);
    }
    assert.doesNotMatch(text, /href="[^"]*\.(dmg|pkg|exe|msi|msix|apk|ipa|snap|AppImage)"/i, `Fake binary URL in ${file}`);
  }
});
