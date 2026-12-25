// Shared tokens copied from the supplied Introduction Portal HTML source.
globalThis.tailwind = globalThis.tailwind || {};
globalThis.tailwind.config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  plugins: [require("@tailwindcss/forms")],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "primary-navy": "#12345A",
        "government-blue": "#1769AA",
        teal: "#159A91",
        background: "#F4F7FB",
        white: "#FFFFFF",
        "main-text": "#243447",
        primary: "#1769AA",
        "on-primary": "#FFFFFF",
        "primary-container": "#E9F1FF",
        "on-primary-container": "#003257",
        navy: "#12345A",
        "on-navy": "#FFFFFF",
        surface: "#FFFFFF",
        "on-surface": "#243447",
        "surface-muted": "#F4F7FB",
        "on-surface-muted": "#5B5E66",
        "surface-subtle": "#EEF2F7",
        "on-surface-subtle": "#2D3137",
        outline: "#DCE4EE",
        "outline-strong": "#C3C6CF",
        success: "#006A64",
        "on-success": "#FFFFFF",
        "success-container": "#E6F7F5",
        "on-success-container": "#003733",
        warning: "#9A5B00",
        "on-warning": "#FFFFFF",
        "warning-container": "#FFF4E0",
        "on-warning-container": "#5C3600",
        error: "#BA1A1A",
        "on-error": "#FFFFFF",
        "error-container": "#FFEDEA",
        "on-error-container": "#690005",
        "primary-95": "#E9F1FF",
        "primary-90": "#D1E4FF",
        "primary-20": "#003257",
        "secondary-95": "#EBF1FF",
        "secondary-90": "#D4E3FF",
        "tertiary-40": "#006A64",
        "tertiary-95": "#B2FFF6",
        "tertiary-99": "#F2FFFC",
        "neutral-40": "#506074",
        "neutral-50": "#68788E",
        "neutral-60": "#8292A9",
        "neutral-variant-90": "#DDE3EE",
        "neutral-variant-95": "#EBF1FC",
        "light-primary": "#1769AA",
        "light-on-primary": "#FFFFFF",
        "light-secondary": "#12345A",
        "light-on-secondary": "#FFFFFF",
        "light-tertiary": "#006A64",
        "light-on-tertiary": "#FFFFFF",
        "light-surface": "#F4F7FB",
        "light-on-surface": "#243447",
        "light-surface-card": "#FFFFFF",
        "light-on-surface-card": "#243447",
        "light-surface-subtle": "#EBF1FC",
        "light-on-surface-subtle": "#243447",
        "light-on-surface-muted": "#506074",
        "light-outline": "#8292A9",
        "light-outline-variant": "#DDE3EE",
        "light-primary-tint": "#E9F1FF",
        "light-on-primary-tint": "#003257",
        "light-teal-tint": "#F2FFFC",
        "light-on-teal-tint": "#003733",
        "light-success": "#15803D",
        "light-on-success": "#FFFFFF",
        "light-success-tint": "#F6FFF2",
        "light-on-success-tint": "#003916",
        "light-warning": "#B45309",
        "light-on-warning": "#FFFFFF",
        "light-warning-tint": "#FFEDE5",
        "light-on-warning-tint": "#532200",
        "light-error": "#B91C1C",
        "light-on-error": "#FFFFFF",
        "light-error-tint": "#FFEDEA",
        "light-on-error-tint": "#690005",
      },
      borderRadius: {
        sm: "4px",
        DEFAULT: "8px",
        md: "12px",
        lg: "16px",
        full: "9999px",
      },
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "16px",
        "gutter-lg": "24px",
        "gutter-xl": "32px",
        section: "32px",
        "section-sm": "48px",
        "section-lg": "64px",
        "page-margin": "24px",
      },
      fontFamily: {
        display: ['"Radio Canada Big"', "sans-serif"],
        headline: ['"Radio Canada Big"', "sans-serif"],
        title: ['"Plus Jakarta Sans"', "sans-serif"],
        body: ['"Plus Jakarta Sans"', "sans-serif"],
        label: ['"Plus Jakarta Sans"', "sans-serif"],
        mono: ['"Red Hat Mono"', "monospace"],
      },
      fontSize: {
        "display-lg": [
          "48px",
          { lineHeight: "56px", letterSpacing: "-0.5px", fontWeight: "700" },
        ],
        "display-lg-mobile": [
          "32px",
          { lineHeight: "38px", letterSpacing: "-0.25px", fontWeight: "700" },
        ],
        "display-md": [
          "36px",
          { lineHeight: "44px", letterSpacing: "-0.25px", fontWeight: "700" },
        ],
        "display-md-mobile": [
          "28px",
          { lineHeight: "34px", letterSpacing: "-0.2px", fontWeight: "700" },
        ],
        "headline-lg": [
          "32px",
          { lineHeight: "40px", letterSpacing: "-0.2px", fontWeight: "700" },
        ],
        "headline-md": [
          "24px",
          { lineHeight: "32px", letterSpacing: "-0.15px", fontWeight: "700" },
        ],
        "headline-sm": [
          "20px",
          { lineHeight: "28px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "title-lg": [
          "18px",
          { lineHeight: "26px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "title-md": [
          "16px",
          { lineHeight: "24px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "title-sm": [
          "14px",
          { lineHeight: "20px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "body-lg": [
          "16px",
          { lineHeight: "26px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "body-md": [
          "15px",
          { lineHeight: "24px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "body-sm": [
          "13px",
          { lineHeight: "20px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "label-lg": [
          "14px",
          { lineHeight: "20px", letterSpacing: "0.1px", fontWeight: "600" },
        ],
        "label-md": [
          "12px",
          { lineHeight: "16px", letterSpacing: "0.4px", fontWeight: "600" },
        ],
        "label-sm": [
          "11px",
          { lineHeight: "16px", letterSpacing: "0.5px", fontWeight: "600" },
        ],
        "mono-sm": [
          "13px",
          { lineHeight: "20px", letterSpacing: "0px", fontWeight: "500" },
        ],
      },
      transitionDuration: {
        "state-change": "120ms",
        "surface-enter": "200ms",
        "surface-exit": "150ms",
      },
      transitionDelay: {
        "state-change": "0ms",
        "surface-enter": "0ms",
        "surface-exit": "0ms",
      },
      transitionTimingFunction: {
        "state-change": "ease-out",
        "surface-enter": "cubic-bezier(0.2, 0, 0, 1)",
        "surface-exit": "cubic-bezier(0.3, 0, 1, 1)",
      },
    },
  },
};
module.exports = globalThis.tailwind.config;

// The Admin source uses different values for shared utility names.
const adminTokens = require("./scripts/admin-tailwind-tokens.json");
const adminKeys = (values) =>
  Object.fromEntries(
    Object.entries(values).map(([key, value]) => ["admin-" + key, value]),
  );
const adminTheme = module.exports.theme.extend;
Object.assign(adminTheme.colors, adminKeys(adminTokens.colors));
Object.assign(adminTheme.spacing, adminKeys(adminTokens.spacing));
Object.assign(adminTheme.fontFamily, adminKeys(adminTokens.fontFamily));
Object.assign(adminTheme.fontSize, adminKeys(adminTokens.fontSize));
Object.assign(adminTheme.borderRadius, {
  admin: adminTokens.borderRadius.DEFAULT,
  ...adminKeys(adminTokens.borderRadius),
});
Object.assign(
  adminTheme.transitionDuration,
  adminKeys(adminTokens.transitionDuration),
);
Object.assign(
  adminTheme.transitionTimingFunction,
  adminKeys(adminTokens.transitionTimingFunction),
);
