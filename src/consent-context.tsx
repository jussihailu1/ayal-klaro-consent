"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type {
  ConsentChoices,
  ConsentConfiguration,
  ConsentContextValue,
  ConsentProviderProps,
  ConsentService,
  OptionalConsentPurpose,
} from "./types";

export const OPEN_CONSENT_SETTINGS_EVENT = "ayal-consent:open-settings";

type KlaroManager = {
  confirmed: boolean;
  changeAll: (value: boolean) => void;
  updateConsent: (name: string, value: boolean) => void;
  getConsent: (name: string) => boolean;
  saveAndApplyConsents: (eventType: string) => void;
  watch: (watcher: KlaroWatcher) => void;
  unwatch: (watcher: KlaroWatcher) => void;
};

type KlaroWatcher = {
  update: () => void;
};

type KlaroManagerConstructor = new (
  config: Record<string, unknown>,
) => KlaroManager;

const EMPTY_CHOICES: ConsentChoices = {
  analytics: false,
  marketing: false,
  external_media: false,
};

const ConsentContext = createContext<ConsentContextValue | null>(null);

function getChoices(
  manager: KlaroManager,
  services: ConsentService[],
): ConsentChoices {
  return services.reduce<ConsentChoices>(
    (choices, service) => ({
      ...choices,
      [service.purpose]:
        choices[service.purpose] || manager.getConsent(service.name),
    }),
    { ...EMPTY_CHOICES },
  );
}

function toKlaroConfig(config: ConsentConfiguration) {
  return {
    version: 2,
    storageMethod: "cookie",
    storageName: config.storageName,
    cookieExpiresAfterDays: config.cookieExpiresAfterDays ?? 180,
    default: false,
    noNotice: true,
    services: [
      {
        name: "necessary",
        title: config.copy.necessary.title,
        description: config.copy.necessary.description,
        purposes: ["necessary"],
        required: true,
      },
      ...config.services.map((service) => ({
        name: service.name,
        title: service.title,
        description: service.description,
        purposes: [service.purpose],
        cookies: service.cookies,
        default: false,
        onAccept: service.onAccept,
        onDecline: service.onDecline,
      })),
    ],
  };
}

export function ConsentProvider({
  config,
  children,
}: ConsentProviderProps) {
  const managerRef = useRef<KlaroManager | null>(null);
  const [ready, setReady] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [bannerOpen, setBannerOpen] = useState(false);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [appliedChoices, setAppliedChoices] =
    useState<ConsentChoices>(EMPTY_CHOICES);
  const [choices, setChoices] = useState<ConsentChoices>(EMPTY_CHOICES);

  const services = config.services;
  const hasOptionalServices = services.length > 0;

  const syncFromManager = useCallback(
    (manager: KlaroManager) => {
      const managerChoices = getChoices(manager, services);
      setConfirmed(manager.confirmed);
      setAppliedChoices(managerChoices);
      setChoices(managerChoices);
    },
    [services],
  );

  useEffect(() => {
    let active = true;
    let manager: KlaroManager | null = null;
    const watcher: KlaroWatcher = {
      update: () => {
        if (manager) syncFromManager(manager);
      },
    };

    void import("klaro/dist/cm-no-css").then((module) => {
      if (!active) return;
      const Manager = (module.default ??
        module) as unknown as KlaroManagerConstructor;
      manager = new Manager(toKlaroConfig(config));
      manager.watch(watcher);
      managerRef.current = manager;
      syncFromManager(manager);
      setBannerOpen(hasOptionalServices && !manager.confirmed);
      setReady(true);
    });

    return () => {
      active = false;
      manager?.unwatch(watcher);
      managerRef.current = null;
    };
  }, [config, hasOptionalServices, syncFromManager]);

  const openPreferences = useCallback(() => {
    const manager = managerRef.current;
    if (manager) syncFromManager(manager);
    setBannerOpen(false);
    setPreferencesOpen(true);
  }, [syncFromManager]);

  useEffect(() => {
    window.addEventListener(OPEN_CONSENT_SETTINGS_EVENT, openPreferences);
    return () =>
      window.removeEventListener(OPEN_CONSENT_SETTINGS_EVENT, openPreferences);
  }, [openPreferences]);

  const closePreferences = useCallback(() => {
    const manager = managerRef.current;
    if (manager) syncFromManager(manager);
    setPreferencesOpen(false);
    if (hasOptionalServices && !manager?.confirmed) setBannerOpen(true);
  }, [hasOptionalServices, syncFromManager]);

  const saveAll = useCallback(
    (value: boolean) => {
      const manager = managerRef.current;
      if (!manager) return;
      manager.changeAll(value);
      manager.saveAndApplyConsents(value ? "accept_all" : "essential_only");
      syncFromManager(manager);
      setBannerOpen(false);
      setPreferencesOpen(false);
    },
    [syncFromManager],
  );

  const setPurpose = useCallback(
    (purpose: OptionalConsentPurpose, value: boolean) => {
      setChoices((current) => ({ ...current, [purpose]: value }));
    },
    [],
  );

  const savePreferences = useCallback(() => {
    const manager = managerRef.current;
    if (!manager) return;
    manager.updateConsent("necessary", true);
    services.forEach((service) => {
      manager.updateConsent(service.name, choices[service.purpose]);
    });
    manager.saveAndApplyConsents("save_preferences");
    syncFromManager(manager);
    setBannerOpen(false);
    setPreferencesOpen(false);
  }, [choices, services, syncFromManager]);

  const value = useMemo<ConsentContextValue>(
    () => ({
      ready,
      confirmed,
      hasOptionalServices,
      bannerOpen,
      preferencesOpen,
      appliedChoices,
      choices,
      openPreferences,
      closePreferences,
      acceptAll: () => saveAll(true),
      acceptEssentialOnly: () => saveAll(false),
      setPurpose,
      savePreferences,
    }),
    [
      bannerOpen,
      appliedChoices,
      choices,
      closePreferences,
      confirmed,
      hasOptionalServices,
      openPreferences,
      preferencesOpen,
      ready,
      saveAll,
      savePreferences,
      setPurpose,
    ],
  );

  return (
    <ConsentContext.Provider value={value}>
      {children}
    </ConsentContext.Provider>
  );
}

export function useConsent() {
  const context = useContext(ConsentContext);
  if (!context) {
    throw new Error("useConsent must be used inside ConsentProvider");
  }
  return context;
}
