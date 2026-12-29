import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type Plugin } from "vite";

// CSP chỉ chèn khi build: dev của Vite cần script inline
const csp: Plugin = {
  name: "csp",
  apply: "build",
  transformIndexHtml: () => [
    {
      tag: "meta",
      injectTo: "head-prepend",
      attrs: {
        "http-equiv": "Content-Security-Policy",
        content:
          "default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'none'; connect-src 'self' https://generativelanguage.googleapis.com",
      },
    },
  ],
};

// https://vite.dev/config/
export default defineConfig({
  server: {
    // Không phục vụ thư mục PDF gốc giải nén tại máy dev (PDF lên web phát hành qua GitHub Release assets).
    fs: {
      deny: [
        ".env",
        ".env.*",
        "*.{crt,pem}",
        "**/.git/**",
        "**/Tai-lieu-tham-khao/**",
      ],
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (id.includes("recharts")) return "vendor-recharts";
          if (id.includes("dexie")) return "vendor-dexie";
          if (id.includes("zod")) return "vendor-zod";
          if (
            id.includes("/react/") ||
            id.includes("\\react\\") ||
            id.includes("react-dom") ||
            id.includes("react-router")
          ) {
            return "vendor-react";
          }
        },
      },
    },
  },
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
    csp,
  ],
});
