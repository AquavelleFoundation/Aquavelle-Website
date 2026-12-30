'use client';

// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Aquavelle / Innvt contributors.

import { useState } from 'react';
import { HABITAT_SCENES } from '@/lib/showcase-data';

export function HabitatGallery() {
  const [selectedId, setSelectedId] = useState<string>(HABITAT_SCENES[0].id);
  const active = HABITAT_SCENES.find((scene) => scene.id === selectedId) ?? HABITAT_SCENES[0];

  return (
    <div className="aqua-card-strong p-6 sm:p-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="flex flex-col gap-2 lg:w-80 shrink-0" role="tablist" aria-label="Canonical Aquavelle habitats">
          {HABITAT_SCENES.map((scene) => {
            const isSelected = scene.id === active.id;
            return (
              <button
                key={scene.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedId(scene.id)}
                className={`min-h-[44px] w-full rounded-xl border px-4 py-3 text-left transition-colors ${
                  isSelected
                    ? 'border-[var(--showcase-glass-border-strong)] bg-[var(--showcase-accent-soft)] text-[var(--showcase-text)]'
                    : 'border-[var(--showcase-glass-border)] bg-[var(--showcase-glass-card)] text-[var(--showcase-text-secondary)] hover:text-[var(--showcase-text)]'
                }`}
              >
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--showcase-accent-text)]">
                  {scene.biome}
                </div>
                <div className="text-sm font-semibold">{scene.title}</div>
              </button>
            );
          })}
        </div>

        <div className="flex-1" role="tabpanel" aria-label={active.title}>
          <div className="overflow-hidden rounded-2xl border border-[var(--showcase-glass-border)] bg-[var(--showcase-canvas)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={active.imagePath}
              alt={`${active.title} — ${active.biome}`}
              width={active.width}
              height={active.height}
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
          <div className="mt-4 flex flex-col gap-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--showcase-accent-text)]">
              {active.biome}
            </p>
            <h3 className="text-xl font-semibold text-[var(--showcase-text)]">{active.title}</h3>
            <p className="text-sm text-[var(--showcase-text-secondary)]">{active.description}</p>
            <p className="text-xs text-[var(--showcase-text-muted)]">
              Illustrative studio artwork synchronized from Shared/design/welcome/scenes.json — not field
              photography or automated species identification.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
