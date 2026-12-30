'use client';

// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Aquavelle / Innvt contributors.

import { useSyncExternalStore } from 'react';

type Appearance = 'dark' | 'light';

function readAppearance(): Appearance {
  if (typeof document === 'undefined') return 'dark';
  return document.documentElement.getAttribute('data-appearance') === 'light' ? 'light' : 'dark';
}

function subscribeAppearance(onStoreChange: () => void): () => void {
  const observer = new MutationObserver(onStoreChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-appearance'],
  });
  return () => observer.disconnect();
}

export function ThemeToggle() {
  const appearance = useSyncExternalStore<Appearance>(
    subscribeAppearance,
    readAppearance,
    () => 'dark'
  );

  function toggle() {
    const next: Appearance = appearance === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-appearance', next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="aqua-btn-secondary"
      aria-label={
        appearance === 'dark' ? 'Switch to Light Crystal Water theme' : 'Switch to Dark Obsidian theme'
      }
    >
      <span aria-hidden="true">{appearance === 'dark' ? '☀' : '☾'}</span>
      <span>{appearance === 'dark' ? 'Light' : 'Dark'}</span>
    </button>
  );
}
