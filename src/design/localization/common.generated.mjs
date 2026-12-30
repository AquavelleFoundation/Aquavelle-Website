// SPDX-License-Identifier: MPL-2.0
// Copyright Innvt contributors
// Generated common original; source SHA-256 401e2eb7eabe758b1e9ce6b0df7fdb83fbd3e8c090f6743bea97553790ae12c5.
// Source: src/Innvt.Framework.Core/Localization/common.original.en.json
const freeze = value => {
  if (value && typeof value === "object") {
    for (const child of Object.values(value)) freeze(child);
    Object.freeze(value);
  }
  return value;
};
export const commonOriginalSourceSha256 = "401e2eb7eabe758b1e9ce6b0df7fdb83fbd3e8c090f6743bea97553790ae12c5";
export const commonOriginalData = freeze({
  "namespaceId": "innvt.common",
  "metadata": {
    "languageTag": "en",
    "referenceRevision": "innvt-common-en-v1",
    "sourceId": "innvt.common.original.en",
    "origin": "Original",
    "quality": "CommunityReviewPending",
    "direction": "LeftToRight",
    "scripts": [
      "Latn"
    ],
    "fonts": []
  },
  "messages": {
    "back": "Back",
    "close-pane": "Close pane",
    "current-item": "Current item",
    "navigation-region": "Navigation",
    "loading": "Loading",
    "retry": "Retry"
  },
  "plurals": {}
});
