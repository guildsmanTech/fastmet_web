import {defineConfig} from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import tailwindcss from "@tailwindcss/vite";
import {fleetPages} from "./vite.fleet-pages";
// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), fleetPages()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
