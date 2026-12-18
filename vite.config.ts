import { copyFileSync } from "node:fs"
import path from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"

// The course data lives at the repo root (catalog.json, sample-orders.json).
// The dev server serves them from there; this copies them into dist on build
// so the deployed site can fetch them the same way.
const DATA_FILES = ["catalog.json", "sample-orders.json"]

function copyDataFiles(): Plugin {
  let outDir = "dist"
  return {
    name: "copy-data-files",
    apply: "build",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      for (const file of DATA_FILES) {
        copyFileSync(path.resolve(import.meta.dirname, file), path.join(outDir, file))
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), copyDataFiles()],
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "./src") },
  },
})
