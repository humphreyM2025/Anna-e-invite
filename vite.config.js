import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

export default defineConfig({
  base: "./",
  plugins: [react(), viteSingleFile()],
  build: {
    assetsInlineLimit: 100000000,
    cssCodeSplit: false,
    target: "es2018",
    rollupOptions: {
      output: {
        assetFileNames: ({ name }) =>
          name === "fav-icon.png"
            ? "fav-icon.png"
            : "assets/[name]-[hash][extname]",
      },
    },
  },
});
