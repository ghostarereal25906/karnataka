import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // TEMP-DEV: allows the agent to persist the rendered canvas for comparison.
      {
        name: 'save-ticket-hook',
        configureServer(server) {
          server.middlewares.use('/__save-ticket', (req, res) => {
            const chunks: Buffer[] = [];
            req.on('data', (c) => chunks.push(c));
            req.on('end', () => {
              const body = Buffer.concat(chunks).toString('utf8');
              const base64 = body.replace(/^data:image\/png;base64,/, '');
              fs.writeFileSync(path.resolve(process.cwd(), '.tmp', 'ticket.png'), Buffer.from(base64, 'base64'));
              res.statusCode = 200;
              res.end('ok');
            });
          });
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname ?? '.', '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
