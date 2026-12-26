import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { playwright } from "@vitest/browser-playwright";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";

const storybookConfigDir = new URL("./.storybook", import.meta.url).pathname;

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": new URL("./src", import.meta.url).pathname,
    },
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          environment: "jsdom",
          // Each file still gets its own page, but much faster than with a new process.
          pool: "vmThreads",
          setupFiles: ["./src/test/setup.ts"],
          globals: true,
          include: ["src/**/*.test.{ts,tsx}"],
        },
      },
      {
        extends: true,
        plugins: [
          storybookTest({
            configDir: storybookConfigDir,
            storybookScript: "pnpm storybook --no-open",
            tags: { exclude: ["no-vitest"] },
          }),
        ],
        // Found late by Vite, which would reload the page in the middle of a test.
        optimizeDeps: { include: ["react-day-picker/locale"] },
        test: {
          name: "storybook",
          browser: {
            enabled: true,
            provider: playwright({}),
            headless: true,
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
  },
});
