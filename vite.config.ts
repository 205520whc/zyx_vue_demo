import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'

export default defineConfig({
  plugins: [uni()],
  // The bundled ESM build excludes pako's C preprocessor comments, which
  // otherwise get interpreted as uni-app conditional compilation directives.
  resolve: {
    alias: [{ find: /^pdf-lib$/, replacement: 'pdf-lib/dist/pdf-lib.esm.min.js' }],
  },
})
