import mongoose from 'mongoose';
import { app } from './app.js';
const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error(
    'MONGODB_URI is required. Copy .env.example to .env or use npm run demo.',
  );
  process.exit(1);
}
try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  const server = app.listen(
    Number(process.env.PORT) || 4000,
    process.env.HOST || '127.0.0.1',
    () =>
      console.log(
        'Launchpad API ready at http://127.0.0.1:' + (process.env.PORT || 4000),
      ),
  );
  const shutdown = () =>
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
} catch (error) {
  console.error(
    'MongoDB connection failed. Check MONGODB_URI and that MongoDB is running.',
  );
  process.exit(1);
}
