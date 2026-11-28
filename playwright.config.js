import { defineConfig } from "@playwright/test";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

export default defineConfig({
  testDir: "./tests/browser",
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:3192",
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
    command: "node server.js",
    url: "http://127.0.0.1:3192/api/config",
    reuseExistingServer: false,
    env: {
      PORT: "3192",
      NODE_ENV: "production",
      STORAGE_DIR: mkdtempSync(path.join(tmpdir(), "padhai-browser-")),
      UPLOAD_TOKEN: "browser-test-token",
      B2_ENDPOINT: "",
      B2_REGION: "",
      B2_BUCKET: "",
      B2_KEY_ID: "",
      B2_APPLICATION_KEY: "",
    },
  },
});
