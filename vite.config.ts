import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('./playground', import.meta.url));
const repoRoot = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  root,
  server: {
    fs: {
      // playground の外（src/）を import できるように許可
      allow: [repoRoot],
    },
  },
});
