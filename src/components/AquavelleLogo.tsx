// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Aquavelle / Innvt contributors.

export function AquavelleLogo({ size = 38 }: { size?: number }) {
  const height = Math.round((size * 790) / 1140);
  return (
    <span className="inline-flex items-center justify-center rounded-xl border border-[var(--showcase-glass-border)] bg-[var(--showcase-glass-card)] p-1.5">
      {/* Canonical Aquavelle origami-bird vector mark synced by generate-design.py */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/aquavelle-mark.svg"
        alt="Aquavelle mark"
        width={size}
        height={height}
        className="block"
      />
    </span>
  );
}
