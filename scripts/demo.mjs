import { MongoMemoryServer } from 'mongodb-memory-server';
import { mkdir } from 'node:fs/promises';
import { createServer } from 'vite';
import mongoose from 'mongoose';
import { app } from '../server/src/app.js';
import { Application } from '../server/src/models/Application.js';
await mkdir('.local/mongodb', { recursive: true });
const mongo = await MongoMemoryServer.create({
  instance: {
    dbPath: '.local/mongodb',
    storageEngine: 'wiredTiger',
    dbName: 'launchpad',
  },
});
const uri = mongo.getUri('launchpad');
await mongoose.connect(uri);
if ((await Application.countDocuments()) === 0) {
  const day = (offset) => {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    return date.toISOString().slice(0, 10);
  };
  await Application.insertMany([
    {
      company: 'Frigga Cloud',
      role: 'Software Developer Intern',
      location: 'Remote',
      status: 'Interview',
      appliedDate: day(-5),
      followUpDate: day(1),
      notes:
        'Complete the MERN assessment. Prepare to explain API validation, component design, and MongoDB integration.',
    },
    {
      company: 'Linear',
      role: 'Frontend Engineering Intern',
      location: 'San Francisco, CA',
      status: 'Applied',
      appliedDate: day(-3),
      followUpDate: day(4),
      notes: 'Interested in thoughtful developer tools and interaction design.',
    },
    {
      company: 'Notion',
      role: 'Software Engineering Intern',
      location: 'New York, NY',
      status: 'Saved',
      notes:
        'Review the engineering team and tailor the portfolio before applying.',
    },
    {
      company: 'Razorpay',
      role: 'Full Stack Developer Intern',
      location: 'Bengaluru, India',
      status: 'Interview',
      appliedDate: day(-9),
      followUpDate: day(2),
      notes: 'Practice explaining tradeoffs in REST API design.',
    },
    {
      company: 'Vercel',
      role: 'Developer Experience Intern',
      location: 'Remote',
      status: 'Applied',
      appliedDate: day(-7),
      followUpDate: day(-1),
      notes: 'Follow up with the recruiting team.',
    },
    {
      company: 'Figma',
      role: 'Product Engineering Intern',
      location: 'San Francisco, CA',
      status: 'Offer',
      appliedDate: day(-15),
      notes: 'Sample offer entry. Compare learning opportunities and team fit.',
    },
  ]);
  console.log('Created six fictional example applications.');
}
console.log('Demo uses a real local MongoDB. Data is saved in .local/mongodb.');
const server = await new Promise((resolve, reject) => {
  const listener = app.listen(4000, '127.0.0.1', () => resolve(listener));
  listener.once('error', reject);
});
const vite = await createServer({
  configFile: 'client/vite.config.js',
  root: 'client',
});
await vite.listen();
console.log('Launchpad is ready: http://127.0.0.1:5173 (Ctrl+C to stop)');
let stopping = false;
async function stop() {
  if (stopping) return;
  stopping = true;
  await vite.close();
  await new Promise((resolve) => server.close(resolve));
  await mongoose.disconnect();
  await mongo.stop({ doCleanup: false });
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
