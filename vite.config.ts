import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileViewerRenderers } from '@file-viewer/vite-plugin'

const stub = (file: string) => fileURLToPath(new URL(`./src/stubs/${file}`, import.meta.url))

export default defineConfig({
  plugins: [
    react(),
    fileViewerRenderers({
      // Only the formats this product keeps. Everything else is not bundled.
      renderers: ['word', 'pdf', 'spreadsheet', 'pptx', 'text', 'image'],
      copyAssets: true
    })
  ],
  resolve: {
    alias: [
      // HEIC/HEIF is intentionally not offered; skip the heavy decoder.
      { find: 'heic2any', replacement: stub('heic2any.ts') },
      // Pretty-print is disabled; skip Prettier's parser payload.
      { find: 'prettier/standalone', replacement: stub('prettier.ts') },
      { find: 'prettier/plugins/babel', replacement: stub('prettier.ts') },
      { find: 'prettier/plugins/estree', replacement: stub('prettier.ts') },
      { find: 'prettier/plugins/typescript', replacement: stub('prettier.ts') },
      { find: 'prettier/plugins/postcss', replacement: stub('prettier.ts') },
      { find: 'prettier/plugins/html', replacement: stub('prettier.ts') },
      { find: 'prettier/plugins/markdown', replacement: stub('prettier.ts') },
      { find: 'prettier/plugins/yaml', replacement: stub('prettier.ts') },
      { find: 'prettier/plugins/graphql', replacement: stub('prettier.ts') },
      { find: '@prettier/plugin-xml', replacement: stub('prettier.ts') }
    ]
  }
})
