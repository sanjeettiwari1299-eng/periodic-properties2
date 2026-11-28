import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/pages",
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:3193",
    headless: true,
    reducedMotion: "reduce",
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
      ? {
          executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
          args: ["--no-sandbox", "--disable-dev-shm-usage", "--no-zygote"],
        }
      : {},
  },
  webServer: {
    command: "npm run build:pages && node tests/pages-server.js",
    url: "http://127.0.0.1:3193/periodic-properties2/",
    reuseExistingServer: false,
    timeout: 60000,
    env: { VITE_API_BASE_URL: "", PAGES_BASE_PATH: "/periodic-properties2/" },
  },
});
