# ayal-klaro-consent

A small React consent layer powered by Klaro. It provides a neutral accessible
interface and a headless API for project-specific designs.

```tsx
"use client";

import {
  ConsentRoot,
  ENGLISH_CONSENT_COPY,
  type ConsentConfiguration,
} from "ayal-klaro-consent";
import "ayal-klaro-consent/styles.css";

const config: ConsentConfiguration = {
  storageName: "example_consent_v1",
  policyUrl: "/cookies",
  copy: ENGLISH_CONSENT_COPY,
  services: [],
};

export function SiteConsent() {
  return <ConsentRoot config={config} />;
}
```

Only declare services that are active. Keep organization details, legal text,
tracking IDs, provider callbacks, and branded styles inside the consuming site.

Optional services use one of three shared purposes: `analytics`, `marketing`,
or `external_media`. Use the headless `ConsentProvider` and `useConsent` API
when a site needs a custom interface or must load a service only after consent.
`choices` contains the current preference draft; `appliedChoices` contains the
saved choices that services may act on.
