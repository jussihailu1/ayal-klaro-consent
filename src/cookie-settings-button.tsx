"use client";

import type { ButtonHTMLAttributes } from "react";
import { OPEN_CONSENT_SETTINGS_EVENT } from "./consent-context";

export type CookieSettingsButtonProps =
  ButtonHTMLAttributes<HTMLButtonElement>;

export function CookieSettingsButton({
  type = "button",
  children = "Cookie settings",
  ...props
}: CookieSettingsButtonProps) {
  return (
    <button
      {...props}
      type={type}
      onClick={(event) => {
        props.onClick?.(event);
        if (!event.defaultPrevented) {
          window.dispatchEvent(new Event(OPEN_CONSENT_SETTINGS_EVENT));
        }
      }}
    >
      {children}
    </button>
  );
}
