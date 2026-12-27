import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { createServer } from 'vite';
import { app } from '../server/src/app.js';
const mongo = await MongoMemoryServer.create();
console.log('Browser test MongoDB ready');
await mongoose.connect(mongo.getUri());
const api = app.listen(4000, '127.0.0.1');
const vite = await createServer({
  configFile: 'client/vite.config.js',
  root: 'client',
});
await vite.listen();
console.log('Browser test frontend ready at http://127.0.0.1:5173');
async function stop() {
  await vite.close();
  api.close();
  await mongoose.disconnect();
  await mongo.stop();
  process.exit(0);
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
