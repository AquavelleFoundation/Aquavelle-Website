// SPDX-License-Identifier: MPL-2.0
// Copyright Aquavelle contributors; Innvt contributors
// Offline semantic backend. Hosts retain resource acquisition, rights and all side effects.
import { localizationPolicy as policy } from './policy.generated.mjs';
import { commonOriginalData } from './common.generated.mjs';

const bounds = policy.limits;
const classifications = policy.classifications;
const ownedRules = new WeakSet(), ownedRuleSets = new WeakSet(), ownedFonts = new WeakSet();
const ownedMetadata = new WeakSet(), ownedPlurals = new WeakSet(), ownedCatalogues = new WeakSet();
export const LocalizationFallback = classifications.Fallback;
const own = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
const fail = message => { throw new TypeError(message); };
const ordinalKey = key => typeof key === 'string' && key.length >= 1 && key.length <= bounds.KeyLength && /^[A-Za-z0-9._-]+$/.test(key);
const requireKey = key => { if (!ordinalKey(key)) fail('A bounded ordinal resource identifier is required'); };
const hasControl = value => /[\u0000-\u001f\u007f-\u009f]/u.test(value);
// Unicode runtime whitespace classification; no trimming/normalization of stored text.
const nonblank = value => typeof value === 'string' && /[^\p{White_Space}]/u.test(value);
const readRecord = (value, required, optional = []) => {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      ![Object.prototype, null].includes(Object.getPrototypeOf(value))) fail('A plain data record is required');
  const keys = Reflect.ownKeys(value);
  if (keys.some(key => typeof key !== 'string' || !required.includes(key) && !optional.includes(key)) ||
      required.some(key => !own(value, key))) fail('Unsupported record fields');
  for (const key of keys) if (!own(Object.getOwnPropertyDescriptor(value, key), 'value')) fail('Accessors are not resource data');
  return value;
};
const readEntries = value => {
  readRecord(value, [], Reflect.ownKeys(value));
  return Object.entries(value);
};
const array = (value, maximum, label) => {
  if (!Array.isArray(value) || value.length > maximum || Reflect.ownKeys(value).some(key =>
      key !== 'length' && (typeof key !== 'string' || !/^(?:0|[1-9][0-9]*)$/.test(key) || Number(key) >= value.length))) fail(label);
  // Own descriptor data first; inherited input methods never perform later copying.
  const copied = [];
  for (let index = 0; index < value.length; index++) {
    const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
    if (!descriptor || !own(descriptor, 'value')) fail(label);
    copied[index] = descriptor.value;
  }
  return copied;
};
const member = (group, value) => typeof value === 'string' && own(classifications[group], value);
const copyMap = entries => Object.freeze(Object.assign(Object.create(null), Object.fromEntries(entries)));
const syntax = new RegExp('^(?:' + policy.language.patternBody + ')$', 'u');
const historical = new Set(policy.language.grandfathered.map(tag => tag.toLowerCase()));

export const LanguageTags = Object.freeze({
  scriptDirectionProfileVersion: policy.scriptDirection.version,
  scriptDirectionProfileCommit: policy.scriptDirection.commit,
  scriptDirectionProfileSourceSha256: policy.scriptDirection.sourceSha256,
  isWellFormed(value) {
    if (typeof value !== 'string' || !value.length || value.length > bounds.LanguageTagLength) return false;
    if (historical.has(value.toLowerCase())) return true;
    const match = syntax.exec(value);
    if (!match || match[0].length !== value.length) return false;
    const subtags = value.split('-');
    if (subtags[0].toLowerCase() === 'x') return true;
    const extensions = new Set(), variants = new Set();
    for (let index = 1; index < subtags.length; index++) {
      const part = subtags[index].toLowerCase();
      if (part === 'x') break;
      if (part.length === 1) {
        if (extensions.has(part)) return false;
        extensions.add(part);
        while (index + 1 < subtags.length && subtags[index + 1].length > 1) index++;
      } else if (part.length >= 5 || part.length === 4 && /^[0-9]/.test(part)) {
        if (variants.has(part)) return false;
        variants.add(part);
      }
    }
    return true;
  },
  normalize(value) {
    if (!LanguageTags.isWellFormed(value)) fail('Use a well-formed BCP 47 language identifier');
    return value.toLowerCase();
  },
  getExplicitScript(value) {
    if (!LanguageTags.isWellFormed(value)) fail('Use a well-formed BCP 47 language identifier');
    if (historical.has(value.toLowerCase())) return null;
    const parts = value.split('-');
    if (parts[0].toLowerCase() === 'x') return null;
    let index = 1;
    if (parts[0].length === 2 || parts[0].length === 3) {
      let extlangs = 0;
      while (index < parts.length && extlangs < 3 && /^[A-Za-z]{3}$/.test(parts[index])) { index++; extlangs++; }
    }
    if (index >= parts.length || !/^[A-Za-z]{4}$/.test(parts[index])) return null;
    return parts[index][0].toUpperCase() + parts[index].slice(1).toLowerCase();
  },
  getExplicitScriptDirection(value) {
    const script = LanguageTags.getExplicitScript(value);
    return script !== null && own(policy.scriptDirection.directions, script) ? policy.scriptDirection.directions[script] : 'Unspecified';
  },
  isolateDisplaySegment(value) {
    if (typeof value !== 'string') fail('Display segment must be text');
    return '\u2068' + value + '\u2069';
  },
});

export function createTextRuntime() {
  let encoder = null, segmenter = null;
  try { if (typeof TextEncoder === 'function') encoder = new TextEncoder(); } catch { /* unavailable */ }
  try { if (typeof Intl?.Segmenter === 'function') segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' }); } catch { /* unavailable */ }
  return Object.freeze({
    source: 'runtime', utf8Available: encoder !== null, graphemesAvailable: segmenter !== null,
    utf8ByteLength: encoder ? text => encoder.encode(text).length : null,
    graphemeCount: segmenter ? text => {
      const iterator = segmenter.segment(text)[Symbol.iterator]();
      let count = 0;
      while (!iterator.next().done) count++;
      return count;
    } : null,
  });
}
function strictScalarText(text) {
  for (let index = 0; index < text.length; index++) {
    const code = text.charCodeAt(index);
    if (code >= 0xd800 && code <= 0xdbff) {
      const low = text.charCodeAt(++index);
      if (!(low >= 0xdc00 && low <= 0xdfff)) return false;
    } else if (code >= 0xdc00 && code <= 0xdfff) return false;
  }
  return true;
}
export const UnicodeTextLimits = Object.freeze({
  fits(text, maximumGraphemes, maximumUtf8Bytes, runtime = createTextRuntime()) {
    if (![maximumGraphemes, maximumUtf8Bytes].every(value => Number.isSafeInteger(value) && value >= 0)) throw new RangeError('Invalid text limits');
    if (text === null || text === undefined) return true;
    if (typeof text !== 'string' || text.length > maximumUtf8Bytes || !strictScalarText(text) ||
        runtime?.utf8Available !== true || runtime?.graphemesAvailable !== true ||
        typeof runtime?.utf8ByteLength !== 'function' || typeof runtime?.graphemeCount !== 'function') return false;
    try {
      const bytes = runtime.utf8ByteLength(text), graphemes = runtime.graphemeCount(text);
      return Number.isSafeInteger(bytes) && bytes >= 0 && bytes <= maximumUtf8Bytes &&
        Number.isSafeInteger(graphemes) && graphemes >= 0 && graphemes <= maximumGraphemes;
    } catch { return false; }
  },
});
const category = value => policy.pluralCategories.includes(value);
export class IntegerPluralRule {
  constructor(categoryName, anyOf) {
    if (!category(categoryName) || categoryName === 'other') fail('Use an explicit non-other plural category');
    const clauses = array(anyOf, bounds.PluralClauseCount, 'Plural clauses exceed their bounds').map(clause => {
      const conditions = array(clause, bounds.PluralConditionCount, 'Plural conditions exceed their bounds').map(condition => {
        readRecord(condition, ['modulo', 'minimum', 'maximum'], ['negate']);
        const { modulo, minimum, maximum } = condition, negate = condition.negate ?? false;
        if (!Number.isSafeInteger(modulo) || modulo < 0 || modulo > bounds.PluralModulo ||
            !Number.isSafeInteger(minimum) || minimum < 0 || minimum > bounds.MaximumCount ||
            !Number.isSafeInteger(maximum) || maximum < minimum || maximum > bounds.MaximumCount || typeof negate !== 'boolean') fail('Invalid plural condition');
        return Object.freeze({ modulo, minimum, maximum, negate });
      });
      if (!conditions.length) fail('A plural clause is empty');
      return Object.freeze(conditions);
    });
    if (!clauses.length) fail('A plural rule needs clauses');
    this.category = categoryName; this.anyOf = Object.freeze(clauses); ownedRules.add(this); Object.freeze(this);
  }
}
export class IntegerPluralRules {
  constructor(rules) {
    const copied = array(rules, bounds.PluralRuleCount, 'Plural rules exceed their bounds').slice(), seen = new Set();
    for (const rule of copied) {
      if (!ownedRules.has(rule) || seen.has(rule.category)) fail('Plural rules must be distinct immutable rules');
      seen.add(rule.category);
    }
    this.rules = Object.freeze(copied); this.coverage = policy.capabilities.pluralCoverage; ownedRuleSets.add(this); Object.freeze(this);
  }
  selectCategory(count) {
    if (!Number.isSafeInteger(count) || count < 0 || count > bounds.MaximumCount) throw new RangeError('Unsupported count');
    for (const rule of this.rules) if (rule.anyOf.some(clause => clause.every(condition => {
      const operand = condition.modulo === 0 ? count : count % condition.modulo;
      const inside = operand >= condition.minimum && operand <= condition.maximum;
      return condition.negate ? !inside : inside;
    }))) return rule.category;
    return 'other';
  }
}
function copyScripts(scripts) {
  const copied = array(scripts, bounds.ScriptCount, 'Script declarations exceed their bounds').slice(), seen = new Set();
  for (const script of copied) {
    if (typeof script !== 'string' || script.length !== bounds.ScriptLength || !/^[A-Za-z]+$/.test(script) || seen.has(script.toLowerCase())) fail('Invalid script declaration');
    seen.add(script.toLowerCase());
  }
  return Object.freeze(copied);
}
export class LocaleFontResource {
  constructor(resourceId, familyName, scripts, availability) {
    requireKey(resourceId);
    if (!nonblank(familyName) || familyName.length > bounds.FontFamilyLength || hasControl(familyName) || !member('FontAvailability', availability)) fail('Invalid font declaration');
    this.resourceId = resourceId; this.familyName = familyName; this.scripts = copyScripts(scripts); this.availability = availability; ownedFonts.add(this); Object.freeze(this);
  }
}
export class LocaleResourceMetadata {
  constructor(input) {
    readRecord(input, ['languageTag', 'referenceRevision', 'sourceId', 'origin', 'quality', 'direction'], ['scripts', 'fonts']);
    const { referenceRevision, sourceId, origin, quality, direction } = input;
    if (!nonblank(referenceRevision) || referenceRevision.length > bounds.ReferenceRevisionLength || hasControl(referenceRevision)) fail('Invalid original revision');
    requireKey(sourceId);
    if (!member('Origin', origin) || !member('Quality', quality) || !member('Direction', direction) ||
        ['OriginalFallback', 'Unavailable'].includes(quality) || origin === 'LocalImport' && !['MachinePreview', 'CommunityReviewPending'].includes(quality)) fail('Invalid resource classification');
    const fonts = array(input.fonts ?? [], bounds.FontDeclarationCount, 'Font declarations exceed their bounds').slice(), seen = new Set();
    for (const font of fonts) {
      if (!ownedFonts.has(font) || seen.has(font.resourceId)) fail('Font declarations must be distinct immutable resources');
      seen.add(font.resourceId);
    }
    this.languageTag = LanguageTags.normalize(input.languageTag); this.referenceRevision = referenceRevision; this.sourceId = sourceId;
    this.origin = origin; this.quality = quality; this.direction = direction; this.scripts = copyScripts(input.scripts ?? []);
    this.fonts = Object.freeze(fonts); ownedMetadata.add(this); Object.freeze(this);
  }
}
// A coherent admission snapshot retains callback references only for this construction.
// Its public descriptor contains primitives and is not device-support attestation.
function captureTextRuntime(runtime) {
  if (!runtime || typeof runtime !== 'object') fail('An explicit text runtime is required');
  const { source, utf8Available, graphemesAvailable, utf8ByteLength, graphemeCount } = runtime;
  if (!['runtime', 'host'].includes(source) || typeof utf8Available !== 'boolean' || typeof graphemesAvailable !== 'boolean' ||
      (utf8ByteLength !== null && typeof utf8ByteLength !== 'function') || (graphemeCount !== null && typeof graphemeCount !== 'function') ||
      (utf8Available && typeof utf8ByteLength !== 'function') || (graphemesAvailable && typeof graphemeCount !== 'function')) fail('Invalid text-runtime capabilities');
  return Object.freeze({ source, utf8Available, graphemesAvailable, utf8ByteLength, graphemeCount });
}
function textAdmission(kind, runtime) {
  return Object.freeze({ kind, source: runtime.source, utf8Available: runtime.utf8Available,
    graphemesAvailable: runtime.graphemesAvailable, policyCountsChecked: runtime.utf8Available && runtime.graphemesAvailable });
}
function packagedTextFits(text, maximumGraphemes, maximumUtf8Bytes, runtime) {
  // This scalar/code-unit ceiling bounds shipped data without claiming missing counts.
  if (typeof text !== 'string' || text.length > maximumUtf8Bytes || !strictScalarText(text)) return false;
  try {
    if (runtime.utf8Available) {
      const bytes = runtime.utf8ByteLength(text);
      if (!Number.isSafeInteger(bytes) || bytes < 0 || bytes > maximumUtf8Bytes) return false;
    }
    if (runtime.graphemesAvailable) {
      const graphemes = runtime.graphemeCount(text);
      if (!Number.isSafeInteger(graphemes) || graphemes < 0 || graphemes > maximumGraphemes) return false;
    }
    return true;
  } catch { return false; }
}
function copyPluralForms(forms, rules, validateText) {
  if (!ownedRuleSets.has(rules)) fail('Immutable integer grammar is required');
  const entries = readEntries(forms);
  if (entries.length > bounds.PluralFormCount || !own(forms, 'other')) fail('A plural needs bounded forms including other');
  for (const [key, value] of entries) if (!category(key) || !nonblank(value) || !validateText(value, bounds.PluralGraphemes, bounds.PluralUtf8Bytes)) fail('Invalid plural form');
  return copyMap(entries);
}
function initializePlural(target, forms, rules) {
  target.forms = forms; target.rules = rules; ownedPlurals.add(target); return Object.freeze(target);
}
function copyCatalogue(metadata, messages, plurals, validateText, admitPlural) {
  if (!ownedMetadata.has(metadata)) fail('Immutable resource metadata is required');
  const messageEntries = readEntries(messages), pluralEntries = readEntries(plurals);
  if (messageEntries.length > bounds.MessageCount || pluralEntries.length > bounds.PluralMessageCount) fail('Catalogue exceeds its bounds');
  for (const [key, value] of messageEntries) {
    requireKey(key);
    if (!nonblank(value) || !validateText(value, bounds.MessageGraphemes, bounds.MessageUtf8Bytes)) fail('Invalid message value or unavailable text capability');
  }
  const copiedPlurals = [];
  for (const [key, value] of pluralEntries) { requireKey(key); copiedPlurals.push([key, admitPlural(value)]); }
  return { messages: copyMap(messageEntries), plurals: copyMap(copiedPlurals) };
}
function initializeCatalogue(target, metadata, copied, admission) {
  target.metadata = metadata; target.messages = copied.messages; target.plurals = copied.plurals; target.textAdmission = admission;
  ownedCatalogues.add(target); return Object.freeze(target);
}
export class LocalizedPlural {
  constructor(forms, rules, textRuntime = createTextRuntime()) {
    initializePlural(this, copyPluralForms(forms, rules, (text, graphemes, bytes) => UnicodeTextLimits.fits(text, graphemes, bytes, textRuntime)), rules);
  }
}
export class LocalizationCatalog {
  constructor(metadata, messages, plurals = {}, textRuntime = createTextRuntime()) {
    const captured = captureTextRuntime(textRuntime);
    const validateText = (text, graphemes, bytes) => UnicodeTextLimits.fits(text, graphemes, bytes, captured);
    const copied = copyCatalogue(metadata, messages, plurals, validateText, value => {
      if (!ownedPlurals.has(value)) fail('Immutable plural resource is required');
      // Earlier ownership never replaces validation in this captured admission.
      copyPluralForms(value.forms, value.rules, validateText); return value;
    });
    initializeCatalogue(this, metadata, copied, textAdmission('StrictValidation', captured));
  }
  static fromPackaged(metadata, messages, pluralInputs = {}, textRuntime = createTextRuntime()) {
    if (!ownedMetadata.has(metadata) || !['Original', 'HostSupplied'].includes(metadata.origin)) fail('Packaged resources require Original or HostSupplied metadata');
    const captured = captureTextRuntime(textRuntime);
    const validateText = (text, graphemes, bytes) => packagedTextFits(text, graphemes, bytes, captured);
    const copied = copyCatalogue(metadata, messages, pluralInputs, validateText, input => {
      readRecord(input, ['forms', 'rules']);
      const forms = copyPluralForms(input.forms, input.rules, validateText);
      return initializePlural(Object.create(LocalizedPlural.prototype), forms, input.rules);
    });
    return initializeCatalogue(Object.create(LocalizationCatalog.prototype), metadata, copied, textAdmission('PackagedHostAttestation', captured));
  }
  validateTranslationKeys(original) {
    if (!ownedCatalogues.has(original) || Object.keys(this.messages).some(key => !own(original.messages, key)) ||
        Object.keys(this.plurals).some(key => !own(original.plurals, key))) fail('A resource key is absent from its original namespace');
  }
}
export const SafeTextFormatter = Object.freeze({
  tryFormatTemplate(template, argumentsList) {
    if (typeof template !== 'string' || template.length > bounds.TemplateCharacters) return null;
    let result = '';
    for (let index = 0; index < template.length; index++) {
      const character = template[index]; let part;
      if (character === '{' || character === '}') {
        if (index + 1 < template.length && template[index + 1] === character) { part = character; index++; }
        else {
          if (character !== '{') return null;
          const start = ++index; let argument = 0;
          while (index < template.length && /^[0-9]$/.test(template[index])) {
            if (index - start >= bounds.IndexDigits) return null;
            argument = argument * 10 + Number(template[index++]);
          }
          if (index === start || index >= template.length || template[index] !== '}' || argument >= argumentsList.length) return null;
          part = argumentsList[argument];
          if (typeof part !== 'string') return null;
        }
      } else part = character;
      if (part.length > bounds.OutputCharacters - result.length) return null;
      result += part;
    }
    return result;
  },
});
// Display-only Intl adapter. Host-supplied formatter overrides are explicit and are not device support proofs.
export function resolveFormatting(requestedLanguageTag, runtime = globalThis.Intl) {
  const tag = LanguageTags.normalize(requestedLanguageTag);
  try {
    if (!runtime?.NumberFormat || !runtime?.DateTimeFormat ||
        !runtime.NumberFormat.supportedLocalesOf([tag], { localeMatcher: 'lookup' }).length ||
        !runtime.DateTimeFormat.supportedLocalesOf([tag], { localeMatcher: 'lookup' }).length) return invariantFormatting(tag);
    const number = new runtime.NumberFormat(tag), date = new runtime.DateTimeFormat(tag);
    const actualNumber = number.resolvedOptions().locale, actualDate = date.resolvedOptions().locale;
    if (!LanguageTags.isWellFormed(actualNumber) || !LanguageTags.isWellFormed(actualDate)) return invariantFormatting(tag);
    return formattingContext(tag, actualNumber, actualDate, false, runtime === globalThis.Intl ? 'runtime' : 'host', value => number.format(value), value => date.format(value));
  } catch { return invariantFormatting(tag); }
}
export function invariantFormatting(requestedLanguageTag) {
  return formattingContext(LanguageTags.normalize(requestedLanguageTag), '', '', true, 'invariant', value => String(value), value => value.toISOString());
}
export function fromFormatting(input) {
  readRecord(input, ['requestedLanguageTag', 'resolvedNumberLanguageTag', 'resolvedDateLanguageTag', 'usesInvariantFallback', 'formatNumber', 'formatDate']);
  if (typeof input.usesInvariantFallback !== 'boolean' || typeof input.formatNumber !== 'function' || typeof input.formatDate !== 'function') fail('Explicit formatting functions are required');
  for (const value of [input.resolvedNumberLanguageTag, input.resolvedDateLanguageTag]) if (value !== '') LanguageTags.normalize(value);
  return formattingContext(LanguageTags.normalize(input.requestedLanguageTag), input.resolvedNumberLanguageTag, input.resolvedDateLanguageTag,
    input.usesInvariantFallback, 'host', input.formatNumber, input.formatDate);
}
const formattingInstances = new WeakSet();
function formattingContext(requestedLanguageTag, resolvedNumberLanguageTag, resolvedDateLanguageTag, usesInvariantFallback, source, formatNumber, formatDate) {
  const context = Object.freeze({ requestedLanguageTag, resolvedNumberLanguageTag, resolvedDateLanguageTag, usesInvariantFallback, source,
    formatNumber(value) {
      if (typeof value !== 'number' || !Number.isFinite(value)) throw new RangeError('Finite display number required');
      const text = formatNumber(value); if (typeof text !== 'string') fail('Formatting must return display text'); return text;
    },
    formatDate(value) {
      if (!(value instanceof Date) || !Number.isFinite(value.getTime())) throw new RangeError('Valid display date required');
      const text = formatDate(new Date(value.getTime())); if (typeof text !== 'string') fail('Formatting must return display text'); return text;
    },
  });
  formattingInstances.add(context); return context;
}
export class LocalizationSnapshot {
  constructor(original, requestedLanguageTag, formatting, resources = [], fallbackLanguages = []) {
    if (!ownedCatalogues.has(original) || original.metadata.origin !== 'Original' || !formattingInstances.has(formatting)) fail('Original catalogue and explicit formatting context are required');
    const requested = LanguageTags.normalize(requestedLanguageTag), languages = [requested], seen = new Set(languages);
    for (const language of array(fallbackLanguages, bounds.FallbackLanguageCount, 'Too many fallback languages')) {
      const normalized = LanguageTags.normalize(language);
      if (languages.length === bounds.FallbackLanguageCount || seen.has(normalized)) fail('Fallback languages must be bounded and distinct');
      seen.add(normalized); languages.push(normalized);
    }
    if (!seen.has(original.metadata.languageTag)) {
      if (languages.length === bounds.FallbackLanguageCount) fail('Too many fallback languages');
      languages.push(original.metadata.languageTag);
    }
    const supplied = array(resources, bounds.ResourceCatalogueCount, 'Too many resource catalogues').slice(), sourceIds = new Set();
    for (const resource of supplied) {
      if (!ownedCatalogues.has(resource) || resource.metadata.origin === 'Original' || sourceIds.has(resource.metadata.sourceId)) fail('Supplied catalogues must be distinct non-original resources');
      sourceIds.add(resource.metadata.sourceId);
      if (resource.metadata.referenceRevision === original.metadata.referenceRevision) resource.validateTranslationKeys(original);
    }
    this.original = original; this.requestedLanguageTag = requested; this.formatting = formatting;
    this.resourceLanguages = Object.freeze(languages); this.resources = Object.freeze(languages.flatMap(language => supplied.filter(resource => resource.metadata.languageTag === language)));
    Object.freeze(this);
  }
  #select(key, plural) {
    requireKey(key); let fallback = LocalizationFallback.None;
    for (const resource of this.resources) {
      const contains = own(plural ? resource.plurals : resource.messages, key);
      if (resource.metadata.referenceRevision !== this.original.metadata.referenceRevision) { if (contains) fallback |= LocalizationFallback.StaleReference; continue; }
      if (!contains) { fallback |= LocalizationFallback.MissingTranslation; continue; }
      if (resource.metadata.languageTag !== this.requestedLanguageTag) fallback |= LocalizationFallback.LanguageFallback;
      return { catalogue: resource, fallback };
    }
    if (!own(plural ? this.original.plurals : this.original.messages, key)) return { catalogue: null, fallback: fallback | LocalizationFallback.MissingKey };
    if (this.requestedLanguageTag !== this.original.metadata.languageTag) fallback |= LocalizationFallback.MissingTranslation | LocalizationFallback.LanguageFallback;
    return { catalogue: this.original, fallback };
  }
  #result(key, text, resource, fallback, pluralCategory = null, pluralForm = null) {
    return Object.freeze({ key, text, requestedLanguageTag: this.requestedLanguageTag, resolvedLanguageTag: resource?.languageTag ?? null,
      resource, formatting: this.formatting, fallback, isAvailable: resource !== null, isFallback: fallback !== LocalizationFallback.None,
      quality: resource === null ? 'Unavailable' : resource.origin === 'Original' && fallback !== LocalizationFallback.None ? 'OriginalFallback' : resource.quality,
      direction: resource?.direction ?? 'Unspecified', pluralCategory, pluralForm, pluralCoverage: pluralCategory === null ? null : policy.capabilities.pluralCoverage });
  }
  resolve(key) { const { catalogue, fallback } = this.#select(key, false); return this.#result(key, catalogue?.messages[key] ?? key, catalogue?.metadata ?? null, fallback); }
  format(key, argumentsList) {
    const copied = array(argumentsList, bounds.IndexedArgumentCount, 'Too many indexed arguments').slice();
    if (copied.some(argument => typeof argument !== 'string')) fail('Arguments must be strings');
    const resolved = this.resolve(key); if (!resolved.isAvailable) return resolved;
    const text = SafeTextFormatter.tryFormatTemplate(resolved.text, copied);
    if (text !== null) return this.#result(key, text, resolved.resource, resolved.fallback);
    const original = this.original.messages[key];
    return this.#result(key, SafeTextFormatter.tryFormatTemplate(original, copied) ?? original, this.original.metadata, resolved.fallback | LocalizationFallback.InvalidTemplate);
  }
  resolvePlural(key, count) {
    if (!Number.isSafeInteger(count) || count < 0 || count > bounds.MaximumCount) throw new RangeError('Unsupported count');
    const { catalogue, fallback: initial } = this.#select(key, true);
    if (!catalogue) return this.#result(key, key, null, initial);
    const plural = catalogue.plurals[key], pluralCategory = plural.rules.selectCategory(count);
    let pluralForm = pluralCategory, fallback = initial;
    if (!own(plural.forms, pluralCategory)) { pluralForm = 'other'; fallback |= LocalizationFallback.MissingPluralForm; }
    return this.#result(key, plural.forms[pluralForm].replaceAll('{count}', this.formatting.formatNumber(count)), catalogue.metadata, fallback, pluralCategory, pluralForm);
  }
}

// This one admitted shipped original derives from the canonical common JSON.
// Actual admission remains the existing catalogue path; unavailable counts stay disclosed.
export function createCommonOriginal(textRuntime = createTextRuntime()) {
  const captured = captureTextRuntime(textRuntime);
  const metadata = new LocaleResourceMetadata(commonOriginalData.metadata);
  return LocalizationCatalog.fromPackaged(metadata, commonOriginalData.messages, commonOriginalData.plurals, captured);
}

// Two real snapshots retain independent original/resource provenance and admission.
export function createLocalizationComposition(applicationNamespaceId, applicationOriginal, requestedLanguageTag, formatting,
  commonResources = [], applicationResources = [], fallbackLanguages = [], textRuntime = createTextRuntime()) {
  requireKey(applicationNamespaceId);
  if (applicationNamespaceId === commonOriginalData.namespaceId) fail('The application namespace must differ from the common namespace');
  if (!ownedCatalogues.has(applicationOriginal) || applicationOriginal.metadata.origin !== 'Original') fail('The application original must be an admitted original catalogue');
  const requested = LanguageTags.normalize(requestedLanguageTag);
  if (!formattingInstances.has(formatting) || formatting.requestedLanguageTag !== requested) fail('Formatting must describe the same requested language');
  const commonInputs = Object.freeze(array(commonResources, bounds.ResourceCatalogueCount, 'Too many common resource catalogues'));
  const applicationInputs = Object.freeze(array(applicationResources, bounds.ResourceCatalogueCount, 'Too many application resource catalogues'));
  const fallbackInputs = Object.freeze(array(fallbackLanguages, bounds.FallbackLanguageCount, 'Too many fallback languages'));
  const captured = captureTextRuntime(textRuntime);
  const common = new LocalizationSnapshot(createCommonOriginal(captured), requested, formatting, commonInputs, fallbackInputs);
  const application = new LocalizationSnapshot(applicationOriginal, requested, formatting, applicationInputs, fallbackInputs);
  const select = namespaceId => {
    requireKey(namespaceId);
    if (namespaceId === commonOriginalData.namespaceId) return common;
    if (namespaceId === applicationNamespaceId) return application;
    fail('The localization namespace is unavailable');
  };
  const scoped = (namespaceId, selected, value) => Object.freeze({ namespaceId, originalMetadata: selected.original.metadata, value });
  return Object.freeze({
    commonNamespaceId: commonOriginalData.namespaceId, applicationNamespaceId, requestedLanguageTag: requested, formatting,
    getOriginal(namespaceId) { return select(namespaceId).original; },
    resolve(namespaceId, key) { const selected = select(namespaceId); return scoped(namespaceId, selected, selected.resolve(key)); },
    format(namespaceId, key, argumentsList) { const selected = select(namespaceId); return scoped(namespaceId, selected, selected.format(key, argumentsList)); },
    resolvePlural(namespaceId, key, count) { const selected = select(namespaceId); return scoped(namespaceId, selected, selected.resolvePlural(key, count)); },
  });
}
