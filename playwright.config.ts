import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  workers: 2,
  timeout: 35000,
  use: { baseURL: "http://127.0.0.1:3123", trace: "retain-on-failure" },
  webServer: {
    command: "npm run preview",
    env: { PORT: "3123", HOST: "127.0.0.1" },
    url: "http://127.0.0.1:3123",
    reuseExistingServer: false,
  },
  projects: [
    { name: "chromium", use: { browserName: "chromium" } },
    { name: "webkit", use: { browserName: "webkit" } },
  ],
});
