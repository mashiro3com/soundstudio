import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://kawaiisoundstudio.mashiro3.com",
  output: "static",
  trailingSlash: "ignore",
  build: { format: "preserve", inlineStylesheets: "always" },
  integrations: [sitemap()],
  prefetch: false,
});
