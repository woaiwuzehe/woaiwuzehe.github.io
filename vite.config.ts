import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
const configuredBase=process.env.PAGES_BASE_PATH || '/';
if(!configuredBase.startsWith('/')||configuredBase.includes('..')||configuredBase.includes('\\'))throw new Error('PAGES_BASE_PATH must be a root-relative URL prefix.');
export default defineConfig({ base:configuredBase.endsWith('/')?configuredBase:configuredBase+'/', plugins: [react()] });
