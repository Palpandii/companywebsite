import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import caseStudyPages from './case-study-pages.js';

export default defineConfig({
  plugins: [react(), caseStudyPages()],
});
