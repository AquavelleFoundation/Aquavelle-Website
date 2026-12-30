// SPDX-License-Identifier: MPL-2.0
// Copyright Aquavelle contributors; Innvt contributors
export type LocalizationQuality = 'Reviewed' | 'CommunityReviewed' | 'MachinePreview' | 'CommunityReviewPending' | 'OriginalFallback' | 'Unavailable';
export type LocalizationOrigin = 'Original' | 'HostSupplied' | 'LocalImport';
export type LocaleTextDirection = 'Unspecified' | 'LeftToRight' | 'RightToLeft';
export type FontResourceAvailability = 'Unknown' | 'DeclaredNotLoaded' | 'Available' | 'Unavailable';
export type PluralCategory = 'zero' | 'one' | 'two' | 'few' | 'many' | 'other';
export type PluralCoverage = 'NonNegativeInt32Cardinal';
export const LocalizationFallback: Readonly<{
  None: number; MissingTranslation: number; LanguageFallback: number; StaleReference: number;
  MissingKey: number; InvalidTemplate: number; MissingPluralForm: number;
}>;
export const LanguageTags: Readonly<{
  readonly scriptDirectionProfileVersion: string;
  readonly scriptDirectionProfileCommit: string;
  readonly scriptDirectionProfileSourceSha256: string;
  /** Actual explicit slot only; invalid tags throw and absent slots return null. */
  getExplicitScript(value: string): string | null;
  /** Fixed-profile lookup; no slot, unsupported and UNKNOWN map to Unspecified. */
  getExplicitScriptDirection(value: string): LocaleTextDirection;
  isWellFormed(value: unknown): boolean;
  normalize(value: string): string;
  isolateDisplaySegment(value: string): string;
}>;
/** Actual runtime adapters or explicit host callbacks; availability never promises glyph coverage. */
export interface TextRuntime {
  readonly source: 'runtime' | 'host';
  readonly utf8Available: boolean;
  readonly graphemesAvailable: boolean;
  readonly utf8ByteLength: ((text: string) => number) | null;
  readonly graphemeCount: ((text: string) => number) | null;
}
export function createTextRuntime(): TextRuntime;
export const UnicodeTextLimits: Readonly<{
  fits(text: string | null | undefined, maximumGraphemes: number, maximumUtf8Bytes: number, runtime?: TextRuntime): boolean;
}>;
export interface IntegerPluralCondition {
  readonly modulo: number; readonly minimum: number; readonly maximum: number; readonly negate?: boolean;
}
export class IntegerPluralRule {
  constructor(categoryName: Exclude<PluralCategory, 'other'>, anyOf: readonly (readonly IntegerPluralCondition[])[]);
  readonly category: Exclude<PluralCategory, 'other'>;
  readonly anyOf: readonly (readonly IntegerPluralCondition[])[];
}
export class IntegerPluralRules {
  constructor(rules: readonly IntegerPluralRule[]);
  readonly rules: readonly IntegerPluralRule[];
  readonly coverage: PluralCoverage;
  selectCategory(count: number): PluralCategory;
}
export class LocaleFontResource {
  constructor(resourceId: string, familyName: string, scripts: readonly string[], availability: FontResourceAvailability);
  readonly resourceId: string; readonly familyName: string; readonly scripts: readonly string[];
  readonly availability: FontResourceAvailability;
}
export interface LocaleMetadataInput {
  readonly languageTag: string; readonly referenceRevision: string; readonly sourceId: string;
  readonly origin: LocalizationOrigin; readonly quality: Exclude<LocalizationQuality, 'OriginalFallback' | 'Unavailable'>;
  readonly direction: LocaleTextDirection; readonly scripts?: readonly string[]; readonly fonts?: readonly LocaleFontResource[];
}
export class LocaleResourceMetadata {
  constructor(input: LocaleMetadataInput);
  readonly languageTag: string; readonly referenceRevision: string; readonly sourceId: string;
  readonly origin: LocalizationOrigin; readonly quality: Exclude<LocalizationQuality, 'OriginalFallback' | 'Unavailable'>;
  readonly direction: LocaleTextDirection; readonly scripts: readonly string[]; readonly fonts: readonly LocaleFontResource[];
}
export class LocalizedPlural {
  constructor(forms: Readonly<Partial<Record<PluralCategory, string>>> & Readonly<{ other: string }>, rules: IntegerPluralRules, textRuntime?: TextRuntime);
  readonly forms: Readonly<Partial<Record<PluralCategory, string>>> & Readonly<{ other: string }>;
  readonly rules: IntegerPluralRules;
}
export interface PackagedPluralInput {
  readonly forms: Readonly<Partial<Record<PluralCategory, string>>> & Readonly<{ other: string }>;
  readonly rules: IntegerPluralRules;
}
/** Admission-time primitive snapshot; host callbacks never attest device or glyph support. */
export interface CatalogueTextAdmission {
  readonly kind: 'StrictValidation' | 'PackagedHostAttestation';
  readonly source: TextRuntime['source'];
  readonly utf8Available: boolean; readonly graphemesAvailable: boolean;
  readonly policyCountsChecked: boolean;
}
export class LocalizationCatalog {
  constructor(metadata: LocaleResourceMetadata, messages: Readonly<Record<string, string>>, plurals?: Readonly<Record<string, LocalizedPlural>>, textRuntime?: TextRuntime);
  /** Host-attested shipped resources only; unavailable counts stay explicitly unverified. */
  static fromPackaged(metadata: LocaleResourceMetadata, messages: Readonly<Record<string, string>>,
    pluralInputs?: Readonly<Record<string, PackagedPluralInput>>, textRuntime?: TextRuntime): LocalizationCatalog;
  readonly metadata: LocaleResourceMetadata; readonly messages: Readonly<Record<string, string>>;
  readonly plurals: Readonly<Record<string, LocalizedPlural>>;
  readonly textAdmission: CatalogueTextAdmission;
  validateTranslationKeys(original: LocalizationCatalog): void;
}
export const SafeTextFormatter: Readonly<{
  tryFormatTemplate(template: string, argumentsList: readonly string[]): string | null;
}>;
export interface FormattingContext {
  readonly requestedLanguageTag: string;
  readonly resolvedNumberLanguageTag: string;
  readonly resolvedDateLanguageTag: string;
  readonly usesInvariantFallback: boolean;
  readonly source: 'runtime' | 'host' | 'invariant';
  formatNumber(value: number): string;
  formatDate(value: Date): string;
}
/** Optional injected adapter is explicit host code, not a device-support attestation. */
export function resolveFormatting(requestedLanguageTag: string, runtime?: Pick<typeof Intl, 'NumberFormat' | 'DateTimeFormat'>): FormattingContext;
export function invariantFormatting(requestedLanguageTag: string): FormattingContext;
export function fromFormatting(input: Omit<FormattingContext, 'source'>): FormattingContext;
export interface LocalizedText {
  readonly key: string; readonly text: string; readonly requestedLanguageTag: string;
  readonly resolvedLanguageTag: string | null; readonly resource: LocaleResourceMetadata | null;
  readonly formatting: FormattingContext; readonly fallback: number;
  readonly isAvailable: boolean; readonly isFallback: boolean; readonly quality: LocalizationQuality;
  readonly direction: LocaleTextDirection; readonly pluralCategory: PluralCategory | null;
  readonly pluralForm: PluralCategory | null; readonly pluralCoverage: PluralCoverage | null;
}
export class LocalizationSnapshot {
  constructor(original: LocalizationCatalog, requestedLanguageTag: string, formatting: FormattingContext,
    resources?: readonly LocalizationCatalog[], fallbackLanguages?: readonly string[]);
  readonly original: LocalizationCatalog; readonly requestedLanguageTag: string; readonly formatting: FormattingContext;
  readonly resourceLanguages: readonly string[]; readonly resources: readonly LocalizationCatalog[];
  resolve(key: string): LocalizedText;
  format(key: string, argumentsList: readonly string[]): LocalizedText;
  resolvePlural(key: string, count: number): LocalizedText;
}

/** Generated canonical shipped original; existing packaged admission discloses unavailable counts. */
export function createCommonOriginal(textRuntime?: TextRuntime): LocalizationCatalog;
/** Namespace and actual original metadata beside the exact existing snapshot result. */
export interface ScopedLocalizedText {
  readonly namespaceId: string;
  readonly originalMetadata: LocaleResourceMetadata;
  readonly value: LocalizedText;
}
export interface LocalizationComposition {
  readonly commonNamespaceId: string;
  readonly applicationNamespaceId: string;
  readonly requestedLanguageTag: string;
  readonly formatting: FormattingContext;
  getOriginal(namespaceId: string): LocalizationCatalog;
  resolve(namespaceId: string, key: string): ScopedLocalizedText;
  format(namespaceId: string, key: string, argumentsList: readonly string[]): ScopedLocalizedText;
  resolvePlural(namespaceId: string, key: string, count: number): ScopedLocalizedText;
}
/** Exactly two actual snapshots; no key crossing, loader, preferences or synthetic count descriptor. */
export function createLocalizationComposition(applicationNamespaceId: string, applicationOriginal: LocalizationCatalog,
  requestedLanguageTag: string, formatting: FormattingContext, commonResources?: readonly LocalizationCatalog[],
  applicationResources?: readonly LocalizationCatalog[], fallbackLanguages?: readonly string[], textRuntime?: TextRuntime): LocalizationComposition;
