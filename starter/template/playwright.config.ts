import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  use: { baseURL: "http://localhost:4173" },
  webServer: {
    // Vite allows one preview at a time. `--bypass-lock` lets the tests run while yours is open.
    command: "npm run build && npm run preview -- --port 4173 --strictPort --bypass-lock",
    url: "http://localhost:4173",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone, dark", use: { ...devices["Pixel 7"], colorScheme: "dark" } },
  ],
});
