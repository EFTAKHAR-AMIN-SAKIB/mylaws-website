import { defineConfig, configDefaults } from 'vitest/config';
import { loadEnv } from 'vite';
import path from 'path';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    test: {
      environment: 'node',
      env,
      testTimeout: 25000,
      exclude: [...configDefaults.exclude, 'flutter-app/**'],
    },
  };
});
