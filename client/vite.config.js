import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { APP_PAGES, PAGE_FILES } from "./src/site/paths.js";

// Adds two hints to the top of index.html, so the browser does not find these files late:
// the main text font, and the files of the opened page (/faq -> Info-xxxx.js).
const earlyFiles = () => ({
  name: "early-files",
  transformIndexHtml: {
    order: "post",
    handler(html, { bundle }) {
      if (!bundle) return html; // dev server
      const files = Object.values(bundle), font = files.find((f) => /inter-latin-400-normal.*\.woff2$/.test(f.fileName));
      const needs = (chunk, all = new Set()) => { if (!all.has(chunk.fileName)) { all.add(chunk.fileName); chunk.imports.forEach((name) => bundle[name] && needs(bundle[name], all)); } return all; };
      const built = (path) => {
        const chunk = files.find((f) => f.type === "chunk" && f.facadeModuleId?.replaceAll("\\", "/").endsWith(path));
        if (!chunk) throw new Error(`early-files: no built file for ${path}`);
        return [...needs(chunk)].filter((name) => !html.includes(name));
      };
      const pages = PAGE_FILES.map(([pattern, file]) => [pattern, built(`/src/site/${file}.jsx`)]);
      // Any other address belongs to the app: its screens and the data store
      pages.push([APP_PAGES, [...new Set([...built("/src/context/BusinessData.jsx"), ...built("/src/Erp.jsx")])]]);
      // Before the stylesheet, because a script after it would wait for it
      const script = `for(const [p,f] of ${JSON.stringify(pages)})if(new RegExp(p,"i").test(location.pathname)){for(const n of f){const l=document.createElement("link");l.rel="modulepreload";l.crossOrigin="";l.href="/"+n;document.head.append(l)}break}`;
      return html.replace("</title>", `</title>\n    <link rel="preload" as="font" type="font/woff2" crossorigin href="/${font.fileName}">\n    <script>${script}</script>`);
    },
  },
});

// /api requests go to the Express server, so the browser sees one address
// and the refresh cookie works without CORS trouble.
// Ports come from client/.env (CLIENT_PORT, API_URL), so several apps can run at once.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const proxy = { "/api": { target: env.API_URL || "http://localhost:5060", changeOrigin: true, ws: true } };
  const port = Number(env.CLIENT_PORT) || 5190;
  return {
    plugins: [react(), tailwindcss(), earlyFiles()],
    // shared/ (costing, stitch engine, languages) sits next to client/ and is used by both sides
    server: { port, strictPort: true, proxy, fs: { allow: [".."] } },
    preview: { port, strictPort: true, proxy },
    worker: { format: "es" },
    build: {
      chunkSizeWarningLimit: 900,
      rollupOptions: {
        output: {
          // Keep React in its own file so a named vendor chunk cannot pull charts or the studio onto the home page.
          // Icons stay together, so the first visit is not dozens of tiny requests.
          manualChunks(id) {
            const pack = id.replaceAll("\\", "/").match(/.*\/node_modules\/((?:@[^/]+\/)?[^/]+)\//)?.[1];
            if (pack === "lucide-react") return "icons";
            if (["react", "react-dom", "scheduler", "react-router", "react-router-dom"].includes(pack)) return "react";
          },
        },
      },
    },
    test: { environment: "jsdom", include: ["test/**/*.test.{js,jsx}"], globals: true, setupFiles: ["test/setup.js"], env: { VITE_APP_NAME: "Embroidery ERP" } },
  };
});
