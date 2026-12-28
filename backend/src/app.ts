import cors from 'cors';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ENV } from './config/env.js';
import { requireAdminAuth, requireAdminRoles } from './middleware/auth.middleware.js';
import { adminRouter } from './routes/admin.routes.js';
import { adminAuthRouter } from './routes/adminAuth.routes.js';
import { adminEntitiesRouter } from './routes/adminEntities.routes.js';
import { adminMatchesRouter } from './routes/adminMatches.routes.js';
import { adminUsersRouter } from './routes/adminUsers.routes.js';
import { publicRouter } from './routes/public.routes.js';
import { streamRouter } from './routes/stream.routes.js';
import { userRouter } from './routes/user.routes.js';
import { getSseClientCount } from './utils/sse.js';

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: ENV.corsOrigins,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '5mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      database: 'prisma-mysql',
      sseClients: getSseClientCount(),
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/stream', streamRouter);
  app.use('/api/admin/auth', adminAuthRouter);
  app.use('/api/admin/users', requireAdminAuth, requireAdminRoles('League Director'), adminUsersRouter);
  app.use(
    '/api/admin/matches',
    requireAdminAuth,
    requireAdminRoles('League Director', 'Tournament Admin', 'Scorer'),
    adminMatchesRouter,
  );
  app.use('/api/admin', requireAdminAuth, adminEntitiesRouter);
  app.use('/api/admin', requireAdminAuth, adminRouter);
  app.use('/api/public', publicRouter);
  app.use('/api/user', userRouter);

  if (!process.env.NETLIFY && !process.env.AWS_LAMBDA_FUNCTION_NAME && typeof import.meta.url === 'string') {
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    const frontendDist = path.resolve(__dirname, '..', '..', 'frontend', 'dist');
    if (fs.existsSync(frontendDist)) {
      app.use(express.static(frontendDist));
      app.get(/^(?!\/api\/).*/, (_req, res) => {
        res.sendFile(path.join(frontendDist, 'index.html'));
      });
    }
  }

  return app;
}
