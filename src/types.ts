import type { ReactNode } from "react";

export const CONSENT_PURPOSES = [
  "necessary",
  "analytics",
  "marketing",
  "external_media",
] as const;

export type ConsentPurpose = (typeof CONSENT_PURPOSES)[number];
export type OptionalConsentPurpose = Exclude<ConsentPurpose, "necessary">;

export type ConsentCookie =
  | string
  | RegExp
  | [string | RegExp, string?, string?]
  | {
      pattern: string | RegExp;
      path?: string;
      domain?: string;
    };

export type ConsentService = {
  name: string;
  title: string;
  description: string;
  purpose: OptionalConsentPurpose;
  cookies?: ConsentCookie[];
  onAccept?: () => void;
  onDecline?: () => void;
};

export type ConsentPurposeCopy = {
  title: string;
  description: string;
};

export type ConsentCopy = {
  bannerLabel: string;
  bannerTitle?: string;
  bannerDescription: string;
  preferencesTitle: string;
  preferencesDescription: string;
  necessary: ConsentPurposeCopy;
  purposes: Record<OptionalConsentPurpose, ConsentPurposeCopy>;
  acceptAll: string;
  essentialOnly: string;
  preferences: string;
  savePreferences: string;
  close: string;
  policy: string;
  noOptionalServices: string;
};

export type ConsentConfiguration = {
  storageName: string;
  policyUrl: string;
  services: ConsentService[];
  copy: ConsentCopy;
  cookieExpiresAfterDays?: number;
};

export type ConsentChoices = Record<OptionalConsentPurpose, boolean>;

export type ConsentContextValue = {
  ready: boolean;
  confirmed: boolean;
  hasOptionalServices: boolean;
  bannerOpen: boolean;
  preferencesOpen: boolean;
  appliedChoices: ConsentChoices;
  choices: ConsentChoices;
  openPreferences: () => void;
  closePreferences: () => void;
  acceptAll: () => void;
  acceptEssentialOnly: () => void;
  setPurpose: (purpose: OptionalConsentPurpose, value: boolean) => void;
  savePreferences: () => void;
};

export type ConsentProviderProps = {
  config: ConsentConfiguration;
  children: ReactNode;
};

export type ConsentRootProps = {
  config: ConsentConfiguration;
  className?: string;
};
