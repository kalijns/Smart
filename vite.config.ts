/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Chemins relatifs : l'appli peut être servie depuis n'importe quel sous-dossier.
  base: './',
  // La banque de questions (2 700 questions et leurs explications) pèse l'essentiel du bundle.
  build: { chunkSizeWarningLimit: 1200 },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
});
