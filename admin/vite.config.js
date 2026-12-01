import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Admin panel: served by the Express backend at /admin.
// Build output goes to server/admin-dist (NOT into the public dist/).
export default defineConfig({
  plugins: [react()],
  base: "/admin/",
  build: { outDir: "../server/admin-dist", emptyOutDir: true },
  server: {
    proxy: {
      "/api": "http://localhost:4000",
      "/uploads": "http://localhost:4000",
    },
  },
});
