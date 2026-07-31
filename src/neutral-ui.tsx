"use client";

import { useEffect, useMemo, useRef } from "react";
import { ConsentProvider, useConsent } from "./consent-context";
import type {
  ConsentConfiguration,
  ConsentRootProps,
  OptionalConsentPurpose,
} from "./types";

const PURPOSE_ORDER: OptionalConsentPurpose[] = [
  "analytics",
  "marketing",
  "external_media",
];

function NeutralConsentUI({
  config,
  className,
}: {
  config: ConsentConfiguration;
  className?: string;
}) {
  const consent = useConsent();
  const activePurposes = useMemo(
    () =>
      PURPOSE_ORDER.filter((purpose) =>
        config.services.some((service) => service.purpose === purpose),
      ),
    [config.services],
  );

  if (!consent.ready) return null;

  return (
    <div className={className}>
      {consent.bannerOpen ? (
        <section
          className="ayal-consent-banner"
          aria-label={config.copy.bannerLabel}
        >
          <div className="ayal-consent-banner__copy">
            {config.copy.bannerTitle ? (
              <p className="ayal-consent-banner__title">
                {config.copy.bannerTitle}
              </p>
            ) : null}
            <p>{config.copy.bannerDescription}</p>
            <a href={config.policyUrl}>{config.copy.policy}</a>
          </div>
          <div className="ayal-consent-banner__actions">
            <button type="button" onClick={consent.acceptEssentialOnly}>
              {config.copy.essentialOnly}
            </button>
            <button type="button" onClick={consent.openPreferences}>
              {config.copy.preferences}
            </button>
            <button
              type="button"
              className="ayal-consent-button--primary"
              onClick={consent.acceptAll}
            >
              {config.copy.acceptAll}
            </button>
          </div>
        </section>
      ) : null}

      {consent.preferencesOpen ? (
        <PreferencesDialog
          config={config}
          activePurposes={activePurposes}
        />
      ) : null}
    </div>
  );
}

function PreferencesDialog({
  config,
  activePurposes,
}: {
  config: ConsentConfiguration;
  activePurposes: OptionalConsentPurpose[];
}) {
  const consent = useConsent();
  const dialogRef = useRef<HTMLElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const closePreferences = consent.closePreferences;

  useEffect(() => {
    returnFocusRef.current = document.activeElement as HTMLElement | null;
    const dialog = dialogRef.current;
    const firstFocusable = dialog?.querySelector<HTMLElement>(
      "button, a[href], input",
    );
    firstFocusable?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closePreferences();
        return;
      }
      if (event.key !== "Tab" || !dialog) return;

      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled])',
        ),
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      returnFocusRef.current?.focus();
    };
  }, [closePreferences]);

  return (
    <div className="ayal-consent-overlay" role="presentation">
      <section
        ref={dialogRef}
        className="ayal-consent-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ayal-consent-title"
      >
        <button
          type="button"
          className="ayal-consent-dialog__close"
          aria-label={config.copy.close}
          onClick={consent.closePreferences}
        >
          ×
        </button>
        <header>
          <h2 id="ayal-consent-title">{config.copy.preferencesTitle}</h2>
          <p>{config.copy.preferencesDescription}</p>
        </header>

        <div className="ayal-consent-options">
          <ConsentOption
            title={config.copy.necessary.title}
            description={config.copy.necessary.description}
            checked
            disabled
          />
          {activePurposes.map((purpose) => (
            <ConsentOption
              key={purpose}
              title={config.copy.purposes[purpose].title}
              description={config.copy.purposes[purpose].description}
              checked={consent.choices[purpose]}
              onChange={(value) => consent.setPurpose(purpose, value)}
            />
          ))}
          {activePurposes.length === 0 ? (
            <p className="ayal-consent-dialog__empty">
              {config.copy.noOptionalServices}
            </p>
          ) : null}
        </div>

        <footer>
          {activePurposes.length > 0 ? (
            <>
              <button type="button" onClick={consent.acceptEssentialOnly}>
                {config.copy.essentialOnly}
              </button>
              <button type="button" onClick={consent.savePreferences}>
                {config.copy.savePreferences}
              </button>
              <button
                type="button"
                className="ayal-consent-button--primary"
                onClick={consent.acceptAll}
              >
                {config.copy.acceptAll}
              </button>
            </>
          ) : (
            <button
              type="button"
              className="ayal-consent-button--primary"
              onClick={consent.closePreferences}
            >
              {config.copy.close}
            </button>
          )}
          <a href={config.policyUrl}>{config.copy.policy}</a>
        </footer>
      </section>
    </div>
  );
}

function ConsentOption({
  title,
  description,
  checked,
  disabled = false,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange?: (value: boolean) => void;
}) {
  return (
    <label className="ayal-consent-option">
      <span>
        <strong>{title}</strong>
        <small>{description}</small>
      </span>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange?.(event.target.checked)}
      />
    </label>
  );
}

export function ConsentRoot({ config, className }: ConsentRootProps) {
  return (
    <ConsentProvider config={config}>
      <NeutralConsentUI config={config} className={className} />
    </ConsentProvider>
  );
}

export { NeutralConsentUI };
