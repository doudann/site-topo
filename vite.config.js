import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' : chemins relatifs, le site marche sur https://<user>.github.io/<repo>/
export default defineConfig({
  plugins: [react()],
  base: './',
});
