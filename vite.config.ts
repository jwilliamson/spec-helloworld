import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "/spec-helloworld/",
  plugins: [react()],
  build: {
    rollupOptions: {
      // The service worker is a second entry, written as dist/sw.js with no hash so it
      // can be registered at BASE_URL + "sw.js" (research.md R1, R9).
      input: { main: "index.html", sw: "src/sw.ts" },
      output: {
        entryFileNames: (chunk) => (chunk.name === "sw" ? "sw.js" : "assets/[name]-[hash].js"),
      },
    },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});
