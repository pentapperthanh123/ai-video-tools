import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { createPortalApiHandler } from "./server/api-router.mjs";

const portalApiPlugin = () => ({
  name: "studio-portal-api",
  configureServer(server: import("vite").ViteDevServer) {
    const handler = createPortalApiHandler();
    server.middlewares.use(handler);
  },
  configurePreviewServer(server: import("vite").PreviewServer) {
    const handler = createPortalApiHandler();
    server.middlewares.use(handler);
  },
});

export default defineConfig({
  plugins: [react(), portalApiPlugin()],
  server: {
    host: "127.0.0.1",
    port: 4173,
    strictPort: false,
  },
  preview: {
    host: "127.0.0.1",
    port: 4173,
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});
