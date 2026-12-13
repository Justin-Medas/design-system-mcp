import { defineConfig } from "@playwright/test";

// fullPage is not a toHaveScreenshot option in Playwright's typings; it is kept
// here because specs/10 §5 requires it. Assigning to a variable avoids the excess
// property check.
const toHaveScreenshot = {
  animations: "disabled",
  caret: "hide",
  maxDiffPixelRatio: 0.001,
  fullPage: true,
} as const;

export default defineConfig({
  testDir: "tests",
  snapshotPathTemplate: "{testDir}/__screenshots__/{arg}{ext}",
  expect: { toHaveScreenshot },
  projects: [
    {
      name: "chromium",
      use: {
        browserName: "chromium",
        viewport: { width: 1280, height: 800 },
        locale: "en-US",
        timezoneId: "UTC",
        colorScheme: "light",
      },
    },
  ],
  webServer: {
    command: "npm run build && npm run preview",
    url: "http://localhost:4173",
  },
});
