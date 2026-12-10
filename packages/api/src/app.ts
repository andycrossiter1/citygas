import fs from 'fs';
import path from 'path';
import express from 'express';
import cors from 'cors';
import { DOMAIN_ROUTERS } from './routes/registry';
export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());
  for (const router of DOMAIN_ROUTERS) app.use('/api', router);
  const webDist = path.resolve(__dirname, '../../web/dist');
  const webIndex = path.join(webDist, 'index.html');
  if (fs.existsSync(webIndex)) {
    app.use(express.static(webDist));
    app.get('*', (req, res, next) => {
      if (req.path === '/api' || req.path.startsWith('/api/')) { next(); return; }
      res.sendFile(webIndex);
    });
  }
  return app;
}
