import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
export default defineConfig(({ mode }) => ({
    plugins: [react()],
    define: {
        'process.env.DRAGGABLE_DEBUG': 'false',
        'process.env.NODE_ENV': JSON.stringify(mode === 'production' ? 'production' : 'development')
    },
    build: {
        cssMinify: 'esbuild'
    },
    test: {
        environment: 'jsdom',
        globals: true,
        setupFiles: './src/test/setup.ts',
        css: true,
        coverage: {
            reporter: ['text', 'json-summary']
        }
    }
}));
