/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { apiRouter } from './src/server/routes.js';

async function startServer() {
  const app = express();
  const PORT = 3000;

  console.log('[Server] Initializing Express full-stack application...');

  // Parse JSON payloads automatically
  app.use(express.json());

  // Log all request URIs for audit transparency
  app.use((req, res, next) => {
    const now = new Date().toISOString();
    console.log(`[${now}] ${req.method} ${req.url}`);
    next();
  });

  // Mount API Subsystem
  app.use('/api', apiRouter);

  // Health Verification Endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'active',
      timestamp: new Date().toISOString(),
      service: 'Apex SaaS Backend',
      system: process.release?.name || 'NodeJS',
    });
  });

  // Integrate Vite for hot assets, middleware, or compiled distributions
  if (process.env.NODE_ENV !== 'production') {
    console.log('[Server] Mode: Development. Mounting Vite DevServer Middleware...');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    console.log('[Server] Mode: Production. Serving static build assets...');
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Server] Apex SaaS Platform listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[Server] Critical Bootstrap Failure:', err);
  process.exit(1);
});
