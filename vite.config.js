import react from "@vitejs/plugin-react";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
var projectRoot = fileURLToPath(new URL(".", import.meta.url));
export default defineConfig({
    plugins: [react()],
    resolve: {
        preserveSymlinks: true,
        alias: [
            { find: /^react$/, replacement: path.resolve(projectRoot, "node_modules/react/index.js") },
            { find: /^react\/jsx-runtime$/, replacement: path.resolve(projectRoot, "node_modules/react/jsx-runtime.js") },
            { find: /^react\/jsx-dev-runtime$/, replacement: path.resolve(projectRoot, "node_modules/react/jsx-dev-runtime.js") },
            { find: /^react-dom$/, replacement: path.resolve(projectRoot, "node_modules/react-dom/index.js") },
            { find: /^react-dom\/client$/, replacement: path.resolve(projectRoot, "node_modules/react-dom/client.js") },
        ],
        dedupe: ["react", "react-dom"],
    },
    optimizeDeps: {
        esbuildOptions: {
            preserveSymlinks: true,
        },
    },
    server: {
        host: "127.0.0.1",
        port: 5173,
        strictPort: true,
        preTransformRequests: false,
    },
});
