import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { defineConfig } from "vite";
// https://vite.dev/config/
export default defineConfig({
    plugins: [react(), tailwindcss()],
    resolve: {
        alias: {
            "@": path.resolve(import.meta.dirname, "./src"),
        },
        dedupe: ["react", "react-dom"],
    },
    optimizeDeps: {
        include: ["react", "react-dom", "border-beam"],
    },
    server: {
        host: true,
        port: 5173,
        proxy: {
            "/api": {
                target: "http://127.0.0.1:8000",
                changeOrigin: true,
            },
        },
    },
    build: {
        target: "esnext",
        cssMinify: true,
        rollupOptions: {
            output: {
                manualChunks(id) {
                    if (id.includes("node_modules")) {
                        if (id.includes("react-dom") || id.includes("react-router-dom") || id.includes("/react/")) {
                            return "vendor-react";
                        }
                        if (id.includes("motion")) {
                            return "vendor-motion";
                        }
                        if (id.includes("lucide-react")) {
                            return "vendor-icons";
                        }
                        if (id.includes("recharts")) {
                            return "vendor-charts";
                        }
                        if (id.includes("@tanstack")) {
                            return "vendor-query";
                        }
                    }
                },
            },
        },
        chunkSizeWarningLimit: 1200,
    },
});
