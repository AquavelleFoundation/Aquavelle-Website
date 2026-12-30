// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Aquavelle / Innvt contributors.

import { AquavelleLogo } from '@/components/AquavelleLogo';
import { HabitatGallery } from '@/components/HabitatGallery';
import { ThemeToggle } from '@/components/ThemeToggle';
import {
  ECOSYSTEM_AREAS,
  PLATFORM_SURFACES,
  SECURITY_GUARANTEES,
} from '@/lib/showcase-data';

export default function HomePage() {
  return (
    <>
      <header className="aqua-header" role="banner">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <a
            href="#top"
            className="inline-flex min-h-[44px] items-center gap-3 text-base font-semibold tracking-tight text-[var(--showcase-text)] no-underline"
            aria-label="Aquavelle Home"
          >
            <AquavelleLogo size={34} />
            <span>Aquavelle</span>
          </a>

          <nav className="hidden items-center gap-6 md:flex" aria-label="Primary navigation">
            <a
              href="#ecosystem"
              className="text-sm font-medium text-[var(--showcase-text-secondary)] no-underline hover:text-[var(--showcase-text)]"
            >
              Ecosystem
            </a>
            <a
              href="#habitats"
              className="text-sm font-medium text-[var(--showcase-text-secondary)] no-underline hover:text-[var(--showcase-text)]"
            >
              Biomes
            </a>
            <a
              href="#platforms"
              className="text-sm font-medium text-[var(--showcase-text-secondary)] no-underline hover:text-[var(--showcase-text)]"
            >
              Platforms
            </a>
            <a
              href="#privacy"
              className="text-sm font-medium text-[var(--showcase-text-secondary)] no-underline hover:text-[var(--showcase-text)]"
            >
              Security &amp; OSS
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <a className="aqua-btn-primary" href="#platforms">
              Explore Apps
            </a>
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1}>
        <section id="top" className="mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pt-20">
          <div className="flex flex-wrap gap-2.5" role="list" aria-label="Core Aquavelle promises">
            <span
              role="listitem"
              className="rounded-full border border-[var(--showcase-glass-border)] bg-[var(--showcase-verified-soft)] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--showcase-verified)]"
            >
              Local-First · Offline by Default
            </span>
            <span
              role="listitem"
              className="rounded-full border border-[var(--showcase-glass-border)] bg-[var(--showcase-accent-soft)] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--showcase-accent-text)]"
            >
              Frosted Aqua Glassmorphism
            </span>
            <span
              role="listitem"
              className="rounded-full border border-[var(--showcase-glass-border)] bg-[var(--showcase-glass-card)] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--showcase-text-secondary)]"
            >
              Open Source Client · CNSA 2.0 Security
            </span>
          </div>

          <div className="mt-8 max-w-3xl">
            <h1 className="text-4xl font-semibold tracking-tight text-[var(--showcase-text)] sm:text-5xl">
              For the living world.
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-[var(--showcase-text-secondary)]">
              Aquavelle brings living-water stewardship, aquatic ecosystems, botanical research,
              community groves, and responsible trade together in one calm, local-first workspace —
              keeping your projects, notes, and private records under your control on your own
              devices.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-4">
            <a className="aqua-btn-primary" href="#ecosystem">
              Discover Eight Ecosystem Areas
            </a>
            <a className="aqua-btn-secondary" href="#habitats">
              Browse Living Biomes
            </a>
          </div>
        </section>

        <section id="ecosystem" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--showcase-accent-text)]">
              UNIFIED ARCHITECTURE
            </p>
            <h2 className="mt-1 text-2xl font-semibold text-[var(--showcase-text)] sm:text-3xl">
              Eight Connected Areas, Zero Cloud Lock-In
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[var(--showcase-text-secondary)]">
              Designed for full offline autonomy first, with explicit owner-reviewed synchronization
              only when you choose to connect.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ECOSYSTEM_AREAS.map((area) => (
              <article key={area.id} className="aqua-card p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--showcase-accent-text)]">
                  {area.eyebrow}
                </p>
                <h3 className="mt-2 text-lg font-semibold text-[var(--showcase-text)]">
                  {area.title}
                </h3>
                <p className="mt-2 text-sm text-[var(--showcase-text-secondary)]">{area.summary}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="habitats" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--showcase-accent-text)]">
              CANONICAL HABITAT STUDIOS
            </p>
            <h2 className="mt-1 text-2xl font-semibold text-[var(--showcase-text)] sm:text-3xl">
              Six Living Water Biomes
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[var(--showcase-text-secondary)]">
              Preview the curated aquatic habitats built into Aquavelle’s native welcome canvas
              across freshwater, estuarine, urban, and marine environments.
            </p>
          </div>

          <HabitatGallery />
        </section>

        <section id="platforms" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--showcase-accent-text)]">
              NATIVE MULTI-SURFACE FAMILY
            </p>
            <h2 className="mt-1 text-2xl font-semibold text-[var(--showcase-text)] sm:text-3xl">
              Built Natively Across Your Devices
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[var(--showcase-text-secondary)]">
              Bundle identity <code className="text-[var(--showcase-accent-text)]">com.innvt.aquavelle</code>{' '}
              ships native heads outside the browser showcase, with verifiable checksums and
              signatures published alongside official foundation releases.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {PLATFORM_SURFACES.map((surface) => (
              <article key={surface.id} className="aqua-card p-6">
                <h3 className="text-lg font-semibold text-[var(--showcase-text)]">
                  {surface.name}
                </h3>
                <p className="mt-1 text-xs font-semibold text-[var(--showcase-accent-text)]">
                  {surface.runtime}
                </p>
                <p className="mt-3 text-sm text-[var(--showcase-text-secondary)]">
                  {surface.summary}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section id="privacy" className="mx-auto max-w-6xl px-4 py-12 pb-20 sm:px-6">
          <div className="aqua-card-strong p-6 sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--showcase-verified)]">
              ZERO-LEAK &amp; POST-QUANTUM POSTURE
            </p>
            <h2 className="mt-1 text-2xl font-semibold text-[var(--showcase-text)] sm:text-3xl">
              Privacy, Cryptography &amp; Open Source Separation
            </h2>
            <p className="mt-2 max-w-3xl text-sm text-[var(--showcase-text-secondary)]">
              The open-source Aquavelle client and this showcase site maintain strict physical
              air-gaps from private backend infrastructure, protecting user records and release
              supply chains under the NSA CNSA 2.0 standard.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {SECURITY_GUARANTEES.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-[var(--showcase-glass-border)] bg-[var(--showcase-glass-card)] p-4"
                >
                  <h3 className="text-sm font-semibold text-[var(--showcase-text)]">
                    {item.label}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--showcase-text-secondary)]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer
        role="contentinfo"
        className="border-t border-[var(--showcase-glass-border)] bg-[var(--showcase-glass-nav)]"
      >
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 text-sm text-[var(--showcase-text-secondary)] sm:flex-row sm:items-center sm:px-6">
          <div>
            <strong className="text-[var(--showcase-text)]">Aquavelle</strong> — For the living
            world. Part of the{' '}
            <a
              href="https://innvt.in"
              className="font-medium text-[var(--showcase-accent-text)] underline"
            >
              Innvt
            </a>{' '}
            open ecosystem.
          </div>
          <div className="text-xs text-[var(--showcase-text-muted)]">
            Apache-2.0 Open Source Showcase · Local-First Native Product Architecture
          </div>
        </div>
      </footer>
    </>
  );
}
