import express from 'express';
import helmet from 'helmet';
import mongoose from 'mongoose';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Application } from './models/Application.js';
import { applicationInput } from './validation.js';

export const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use(express.json({ limit: '32kb' }));
// A local single-user app: reject browser writes from other origins.
app.use('/api', (req, res, next) => {
  const origin = req.get('origin');
  if (origin && !['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    const allowed = new Set([
      `http://${req.get('host')}`,
      'http://127.0.0.1:5173',
      'http://localhost:5173',
    ]);
    if (!allowed.has(origin))
      return res.status(403).json({ error: 'Origin not allowed' });
  }
  next();
});
app.get('/api/health', (_req, res) =>
  res
    .status(mongoose.connection.readyState === 1 ? 200 : 503)
    .json({
      status: mongoose.connection.readyState === 1 ? 'ok' : 'unavailable',
    }),
);
app.get('/api/applications', async (_req, res) => {
  const applications = await Application.find().sort({ updatedAt: -1 }).lean();
  res.json({ applications });
});
app.param('id', (req, res, next, id) => {
  if (!/^[a-f\d]{24}$/i.test(id))
    return res.status(400).json({ error: 'Invalid application ID' });
  next();
});
function validate(req, res, next) {
  const result = applicationInput.safeParse(req.body);
  if (!result.success)
    return res
      .status(400)
      .json({
        error: 'Please check your application details',
        fields: result.error.flatten().fieldErrors,
      });
  req.validated = result.data;
  next();
}
app.post('/api/applications', validate, async (req, res) =>
  res
    .status(201)
    .json({ application: await Application.create(req.validated) }),
);
app.put('/api/applications/:id', validate, async (req, res) => {
  const application = await Application.findByIdAndUpdate(
    req.params.id,
    { $set: req.validated },
    { returnDocument: 'after', runValidators: true },
  );
  if (!application)
    return res.status(404).json({ error: 'Application not found' });
  res.json({ application });
});
app.delete('/api/applications/:id', async (req, res) => {
  const application = await Application.findByIdAndDelete(req.params.id);
  if (!application)
    return res.status(404).json({ error: 'Application not found' });
  res.status(204).end();
});
app.use('/api', (_req, res) =>
  res.status(404).json({ error: 'API route not found' }),
);
const dist = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../client/dist',
);
if (existsSync(dist)) {
  app.use(express.static(dist));
  app.get('/{*path}', (_req, res) =>
    res.sendFile(path.join(dist, 'index.html')),
  );
}
app.use((error, _req, res, _next) => {
  if (error.type === 'entity.parse.failed')
    return res.status(400).json({ error: 'Invalid JSON body' });
  if (error.type === 'entity.too.large')
    return res.status(413).json({ error: 'Request is too large' });
  console.error(error.message);
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
});
