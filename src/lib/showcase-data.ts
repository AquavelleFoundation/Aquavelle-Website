// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Aquavelle / Innvt contributors.

export interface EcosystemArea {
  readonly id: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly summary: string;
}

export interface HabitatScene {
  readonly id: string;
  readonly title: string;
  readonly biome: string;
  readonly imagePath: string;
  readonly width: number;
  readonly height: number;
  readonly description: string;
}

export interface PlatformSurface {
  readonly id: string;
  readonly name: string;
  readonly runtime: string;
  readonly summary: string;
}

export const ECOSYSTEM_AREAS: readonly EcosystemArea[] = [
  {
    id: 'projects',
    eyebrow: 'LIVING WORKSPACE',
    title: 'Projects & Care Timelines',
    summary:
      'Organize living water gardens, paludariums, wetlands, and research logs on your own device with durable offline drafts and SQLCipher encryption.',
  },
  {
    id: 'nature',
    eyebrow: 'BIOME ARCHIVE',
    title: 'Habitats, Flora & Fauna Context',
    summary:
      'Structure freshwater, estuarine, and marine observation notes alongside verified habitat metadata without vendor cloud lock-in.',
  },
  {
    id: 'knowledge',
    eyebrow: 'REFERENCE ATLAS',
    title: 'Knowledge & Field Research',
    summary:
      'Cross-reference chemistry baselines, seasonal cycles, and botanical references locally with clean provenance notes.',
  },
  {
    id: 'community',
    eyebrow: 'STEWARD GROVE',
    title: 'Community & Shared Findings',
    summary:
      'Review curated public project snapshots and structured discussions under explicit owner consent and moderation policies.',
  },
  {
    id: 'publishing',
    eyebrow: 'CREATOR STUDIO',
    title: 'Author & Publish Records',
    summary:
      'Draft illustrated journals and build guides offline, then export clean summaries only when you explicitly confirm release.',
  },
  {
    id: 'market',
    eyebrow: 'ETHICAL EXCHANGE',
    title: 'Responsible Trade Discovery',
    summary:
      'Browse sustainable grower listings and draft direct enquiries — zero in-app ad tracking and zero impulse web-checkout dark patterns.',
  },
  {
    id: 'assistant',
    eyebrow: 'AVA + MEMKERNEL',
    title: 'On-Device AI Companion',
    summary:
      'Private assistant workflows powered locally by Ava Core and MemKernel isolation, keeping drafts and personal telemetry on your hardware.',
  },
  {
    id: 'integrations',
    eyebrow: 'EDGE TELEMETRY',
    title: 'Local Sensor & Device Bridges',
    summary:
      'Inspect environmental observations, companion wrist glances, and self-hosted sensor feeds through explicit permission boundaries.',
  },
] as const;

export const HABITAT_SCENES: readonly HabitatScene[] = [
  {
    id: 'water-garden',
    title: 'Sunlit Water Garden',
    biome: 'Temperate Freshwater Margin',
    imagePath: '/welcome/water-garden.png',
    width: 1672,
    height: 941,
    description:
      'Layered floating flora, emergent reeds, and clear shallows designed for calm seasonal maintenance logs.',
  },
  {
    id: 'wetland',
    title: 'Riparian Wetland Shelf',
    biome: 'Marsh & Bio-Filtration Zone',
    imagePath: '/welcome/wetland.png',
    width: 1672,
    height: 941,
    description:
      'Natural nutrient cycling across sedges, quiet pools, and alluvial substrate layers.',
  },
  {
    id: 'forest-stream',
    title: 'Forest Stream Reach',
    biome: 'Cool Oxygenated Lotic Habitat',
    imagePath: '/welcome/forest-stream.png',
    width: 1672,
    height: 941,
    description:
      'Granite riffles, moss-draped stones, and canopy shade tracked for flow, temperature, and micro-habitats.',
  },
  {
    id: 'urban-garden',
    title: 'Courtyard Living Basin',
    biome: 'Compact Urban Micro-Ecosystem',
    imagePath: '/welcome/urban-garden.png',
    width: 1536,
    height: 1024,
    description:
      'Small-footprint balcony and courtyard basins showing how dense ecology thrives in everyday city spaces.',
  },
  {
    id: 'mangrove',
    title: 'Brackish Mangrove Edge',
    biome: 'Estuarine Prop-Root Sanctuary',
    imagePath: '/welcome/mangrove.png',
    width: 1672,
    height: 941,
    description:
      'Intertidal salinity gradients, prop roots, and sheltered nursery zones modeled with tidal notes.',
  },
  {
    id: 'marine',
    title: 'Clear Pelagic & Reef Slope',
    biome: 'Coastal Marine Column',
    imagePath: '/welcome/marine.png',
    width: 1536,
    height: 1024,
    description:
      'High-clarity marine water column and structural reef contours for dedicated parameter logging.',
  },
] as const;

export const PLATFORM_SURFACES: readonly PlatformSurface[] = [
  {
    id: 'desktop',
    name: 'Desktop Workstations',
    runtime: 'macOS (Apple Silicon) · Windows x64 · Linux x64',
    summary:
      'Full Frosted Aqua Glassmorphism shell built on .NET 10 and Avalonia 12 with hardware-isolated secure credential storage.',
  },
  {
    id: 'mobile',
    name: 'Phones, Tablets & Foldables',
    runtime: 'iOS · iPadOS · Android (16 KB Page-Aligned)',
    summary:
      'Adaptive posture navigation and single-column/sidebar layouts engineered for comfortable touch targets and keyboard reflow.',
  },
  {
    id: 'wrist',
    name: 'Wrist Companions',
    runtime: 'watchOS (SwiftUI) · Wear OS (.NET Android)',
    summary:
      'Focused glanceable task status and explicit phone-confirmed continuity with fail-closed lock and offline states.',
  },
] as const;

export const SECURITY_GUARANTEES = [
  {
    label: 'Local-First Vault',
    detail: 'SQLCipher AES-256 encrypted persistence on your device with offline-by-default autonomy.',
  },
  {
    label: 'NSA CNSA 2.0 Standard',
    detail: 'ML-KEM-1024 key establishment, ML-DSA-87 / SLH-DSA release verification, and SHA-384/512 checksums.',
  },
  {
    label: 'Open Source Client',
    detail: 'Auditable AquavelleFoundation repositories completely air-gapped from private backend services.',
  },
  {
    label: 'Zero Dark Patterns',
    detail: 'No advertising trackers, no forced cloud account wall, and zero hidden background telemetry.',
  },
] as const;
