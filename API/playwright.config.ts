import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  timeout: 30_000,
  fullyParallel: false,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: "https://restful-booker.herokuapp.com",
    ignoreHTTPSErrors: true,
    extraHTTPHeaders: {
      Accept: "application/json"
    }
  }
});
