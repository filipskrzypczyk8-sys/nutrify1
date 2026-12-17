import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({ base: process.env.VITE_BASE_PATH || '/nutrify1/', plugins: [react()], server: { host: '0.0.0.0' } });
