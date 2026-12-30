// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Aquavelle / Innvt contributors.

import Link from 'next/link';

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="mx-auto flex min-h-[70dvh] max-w-xl flex-col items-start justify-center px-6 py-16"
    >
      <div className="aqua-card-strong w-full p-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--showcase-accent-text)]">
          404 · PAGE NOT FOUND
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-[var(--showcase-text)]">
          This route is outside the Aquavelle showcase.
        </h1>
        <p className="mt-3 text-sm text-[var(--showcase-text-secondary)]">
          Aquavelle’s native workspace, local vaults, and tools run on your own devices rather than
          a hosted web dashboard.
        </p>
        <div className="mt-6">
          <Link href="/" className="aqua-btn-primary">
            Return to Aquavelle Showcase
          </Link>
        </div>
      </div>
    </main>
  );
}
