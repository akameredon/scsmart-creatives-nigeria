import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    target: 'esnext',
    outDir: 'dist',
    rollupOptions: {
      input: {
        main: resolve(process.cwd(), 'index.html'),
        admin: resolve(process.cwd(), 'admin/index.html'),
        hub: resolve(process.cwd(), 'hub/index.html'),
        learnerRegistration: resolve(process.cwd(), 'learner-registration/index.html'),
        websiteWorkshop: resolve(process.cwd(), 'website-workshop/index.html'),
        projectSubmission: resolve(process.cwd(), 'project-submission/index.html')
      }
    }
  }
});
