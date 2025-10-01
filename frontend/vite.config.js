import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig(({ mode }) => {
  const envDir = path.resolve(__dirname, 'src/env'); 
  const env = loadEnv(mode, envDir);

  return {
    plugins: [react()],
    define: {
      'process.env': env, 
    },
  };
});

