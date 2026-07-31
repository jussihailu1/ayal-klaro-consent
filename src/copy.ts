import type { ConsentCopy } from "./types";

export const ENGLISH_CONSENT_COPY: ConsentCopy = {
  bannerLabel: "Cookie consent",
  bannerTitle: "Your privacy choices",
  bannerDescription:
    "We use necessary cookies to keep this website working. With your permission, we may also use optional services.",
  preferencesTitle: "Cookie preferences",
  preferencesDescription:
    "Choose which optional services may be used. Necessary cookies are always active.",
  necessary: {
    title: "Necessary",
    description:
      "Keeps the website secure and working and remembers your privacy choices.",
  },
  purposes: {
    analytics: {
      title: "Analytics",
      description: "Helps us understand how visitors use the website.",
    },
    marketing: {
      title: "Marketing",
      description: "Measures advertising and may support personalized content.",
    },
    external_media: {
      title: "External media",
      description: "Loads content from external providers such as video or maps.",
    },
  },
  acceptAll: "Accept all",
  essentialOnly: "Essential only",
  preferences: "Preferences",
  savePreferences: "Save preferences",
  close: "Close",
  policy: "Cookie policy",
  noOptionalServices: "This website currently uses necessary cookies only.",
};

export const DUTCH_CONSENT_COPY: ConsentCopy = {
  bannerLabel: "Cookiekeuze",
  bannerTitle: "Jouw privacykeuzes",
  bannerDescription:
    "We gebruiken noodzakelijke cookies om deze website goed te laten werken. Met jouw toestemming kunnen we ook optionele diensten gebruiken.",
  preferencesTitle: "Cookievoorkeuren",
  preferencesDescription:
    "Kies welke optionele diensten gebruikt mogen worden. Noodzakelijke cookies zijn altijd actief.",
  necessary: {
    title: "Noodzakelijk",
    description:
      "Houdt de website veilig en werkend en onthoudt jouw privacykeuzes.",
  },
  purposes: {
    analytics: {
      title: "Analytisch",
      description: "Helpt ons begrijpen hoe bezoekers de website gebruiken.",
    },
    marketing: {
      title: "Marketing",
      description:
        "Meet advertenties en kan gepersonaliseerde inhoud ondersteunen.",
    },
    external_media: {
      title: "Externe media",
      description:
        "Laadt inhoud van externe aanbieders, zoals video’s of kaarten.",
    },
  },
  acceptAll: "Alles accepteren",
  essentialOnly: "Alleen noodzakelijk",
  preferences: "Voorkeuren",
  savePreferences: "Voorkeuren opslaan",
  close: "Sluiten",
  policy: "Cookiebeleid",
  noOptionalServices:
    "Deze website gebruikt momenteel alleen noodzakelijke cookies.",
};
