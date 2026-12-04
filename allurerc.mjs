import { defineConfig } from "allure";

export default defineConfig({
  name: "Swag Labs — QA portfolio",
  output: "./allure-report",
  // Trend charts and "flaky / new failure" marks come from this file.
  // CI keeps it between runs (see .github/workflows/playwright.yml).
  historyPath: "./allure-history/history.jsonl",
  historyLimit: 30,
});
