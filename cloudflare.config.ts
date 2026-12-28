import { defineConfig } from "cf/config";

// Which account it goes to is told by CLOUDFLARE_ACCOUNT_ID, in the environment or in a file .env of one's own.
export default defineConfig({
  worker: { name: "tinyantalya", compatibilityDate: "2026-12-28", domains: ["tinyantalya.com"], workersDev: false, previewUrls: false },
});
