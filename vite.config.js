import { defineConfig } from "vite";
import { configDefaults } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/test/setup.js",
    // Les tests du socle Next.js (next-app/) s'exécutent dans next-app/ avec leur propre configuration.
    exclude: [...configDefaults.exclude, "next-app/**"],
  },
});