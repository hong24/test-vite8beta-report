import { defineConfig, type PluginOption, esmExternalRequirePlugin } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  build: {
    minify: false,
  },
  plugins: [
    react(),
    esmExternalRequirePlugin({
      external: ['react', /^use-sync-external-store(\/.*)?/],
    }),
    vitePluginImportMaps({
      react: "https://esm.sh/react@19.2.0",
      "react/": "https://esm.sh/react@19.2.0/",
      "react-dom": "https://esm.sh/react-dom@19.2.0",
      "react-dom/": "https://esm.sh/react-dom@19.2.0/",
    }),
  ],
});

function vitePluginImportMaps(imports: Record<string, string>): PluginOption {
  return {
    name: "vite-plugin-import-maps",
    config() {
      return {
        build: {
          rolldownOptions: {
            platform: "browser",
            external: Object.keys(imports).map((key) =>
              key.endsWith("/") ? new RegExp(`^${key}.*`) : key
            ),
          },
        },
      };
    },
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        return {
          html,
          tags: [
            {
              tag: "script",
              attrs: {
                type: "importmap",
              },
              children: JSON.stringify({ imports }, null, 2),
              injectTo: "head-prepend",
            },
          ],
        };
      },
    },
  };
}
