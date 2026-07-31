import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  ConsentRoot,
  ConsentProvider,
  CookieSettingsButton,
  ENGLISH_CONSENT_COPY,
  NeutralConsentUI,
  useConsent,
  type ConsentConfiguration,
} from "../src";

class FakeManager {
  confirmed = false;
  consents: Record<string, boolean>;
  config: {
    services: Array<{
      name: string;
      required?: boolean;
      onAccept?: () => void;
      onDecline?: () => void;
    }>;
  };
  watchers = new Set<{ update: () => void }>();

  constructor(config: FakeManager["config"]) {
    this.config = config;
    this.consents = Object.fromEntries(
      config.services.map((service) => [
        service.name,
        Boolean(service.required),
      ]),
    );
    this.apply();
  }

  watch(watcher: { update: () => void }) {
    this.watchers.add(watcher);
  }

  unwatch(watcher: { update: () => void }) {
    this.watchers.delete(watcher);
  }

  changeAll(value: boolean) {
    this.config.services.forEach((service) => {
      this.consents[service.name] = Boolean(service.required || value);
    });
  }

  updateConsent(name: string, value: boolean) {
    this.consents[name] = value;
  }

  getConsent(name: string) {
    return Boolean(this.consents[name]);
  }

  saveAndApplyConsents() {
    this.confirmed = true;
    this.apply();
    this.watchers.forEach((watcher) => watcher.update());
  }

  apply() {
    this.config.services.forEach((service) => {
      if (this.consents[service.name] && this.confirmed) service.onAccept?.();
      else service.onDecline?.();
    });
  }
}

vi.mock("klaro/dist/cm-no-css", () => ({ default: FakeManager }));

const onAccept = vi.fn();
const onDecline = vi.fn();

function config(services: ConsentConfiguration["services"] = []) {
  return {
    storageName: "test_consent_v1",
    policyUrl: "/cookies",
    copy: ENGLISH_CONSENT_COPY,
    services,
  } satisfies ConsentConfiguration;
}

function ChoiceProbe() {
  const { appliedChoices, choices } = useConsent();
  return (
    <output
      data-applied={String(appliedChoices.external_media)}
      data-draft={String(choices.external_media)}
    />
  );
}

describe("ConsentRoot", () => {
  beforeEach(() => {
    onAccept.mockClear();
    onDecline.mockClear();
  });

  it("does not show a first-visit banner without optional services", async () => {
    render(<ConsentRoot config={config()} />);
    await waitFor(() =>
      expect(screen.queryByLabelText("Cookie consent")).toBeNull(),
    );
  });

  it("shows equally available first-layer choices for optional services", async () => {
    render(
      <ConsentRoot
        config={config([
          {
            name: "analytics",
            title: "Analytics",
            description: "Analytics service",
            purpose: "analytics",
          },
        ])}
      />,
    );

    expect(await screen.findByText("Essential only")).toBeTruthy();
    expect(screen.getByText("Preferences")).toBeTruthy();
    expect(screen.getByText("Accept all")).toBeTruthy();
  });

  it("keeps optional callbacks declined when essential-only is chosen", async () => {
    render(
      <ConsentRoot
        config={config([
          {
            name: "analytics",
            title: "Analytics",
            description: "Analytics service",
            purpose: "analytics",
            onAccept,
            onDecline,
          },
        ])}
      />,
    );

    fireEvent.click(await screen.findByText("Essential only"));
    expect(onAccept).not.toHaveBeenCalled();
    expect(onDecline).toHaveBeenCalled();
    expect(screen.queryByLabelText("Cookie consent")).toBeNull();
  });

  it("activates optional callbacks only after acceptance", async () => {
    render(
      <ConsentRoot
        config={config([
          {
            name: "analytics",
            title: "Analytics",
            description: "Analytics service",
            purpose: "analytics",
            onAccept,
            onDecline,
          },
        ])}
      />,
    );

    expect(onAccept).not.toHaveBeenCalled();
    fireEvent.click(await screen.findByText("Accept all"));
    expect(onAccept).toHaveBeenCalledTimes(1);
  });

  it("keeps draft choices separate until preferences are saved", async () => {
    const testConfig = config([
      {
        name: "booking",
        title: "Booking",
        description: "Booking service",
        purpose: "external_media",
      },
    ]);

    render(
      <ConsentProvider config={testConfig}>
        <NeutralConsentUI config={testConfig} />
        <ChoiceProbe />
      </ConsentProvider>,
    );

    fireEvent.click(await screen.findByText("Preferences"));
    fireEvent.click(screen.getByText("External media"));

    const probe = screen.getByRole("status");
    expect(probe.getAttribute("data-draft")).toBe("true");
    expect(probe.getAttribute("data-applied")).toBe("false");

    fireEvent.click(screen.getByText("Save preferences"));
    expect(probe.getAttribute("data-applied")).toBe("true");
  });

  it("opens preferences from the reusable settings button", async () => {
    render(
      <>
        <ConsentRoot config={config()} />
        <CookieSettingsButton>Privacy choices</CookieSettingsButton>
      </>,
    );

    await act(async () => {});
    fireEvent.click(screen.getByText("Privacy choices"));
    expect(await screen.findByRole("dialog")).toBeTruthy();
    expect(screen.getByText("This website currently uses necessary cookies only.")).toBeTruthy();
  });
});
