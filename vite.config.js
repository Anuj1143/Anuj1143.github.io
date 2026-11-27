import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" = relative asset URLs, so the same build works on GitHub Pages
// (user or project site), Netlify, Vercel or any static host.
export default defineConfig({
  plugins: [react()],
  base: "./",
  server: { port: 5173 },
});
