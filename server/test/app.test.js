import { before, after, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { app } from '../src/app.js';
import { Application } from '../src/models/Application.js';
let mongo;
const sample = {
  company: 'Frigga Cloud',
  role: 'Software Developer Intern',
  status: 'Applied',
  appliedDate: '2026-12-24',
  followUpDate: '2026-12-27',
  notes: 'Prepare assessment',
};
before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});
beforeEach(async () => {
  await Application.deleteMany({});
});
after(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});

test('health reflects a connected database', async () => {
  const res = await request(app).get('/api/health').expect(200);
  assert.equal(res.body.status, 'ok');
});
test('create, list, update and delete persist to MongoDB', async () => {
  const created = await request(app)
    .post('/api/applications')
    .send(sample)
    .expect(201);
  const id = created.body.application._id;
  assert.equal((await Application.findById(id)).company, sample.company);
  const list = await request(app).get('/api/applications').expect(200);
  assert.equal(list.body.applications.length, 1);
  const updated = await request(app)
    .put('/api/applications/' + id)
    .send({ ...sample, status: 'Interview', notes: 'Technical round' })
    .expect(200);
  assert.equal(updated.body.application.status, 'Interview');
  assert.equal((await Application.findById(id)).notes, 'Technical round');
  await request(app)
    .delete('/api/applications/' + id)
    .expect(204);
  assert.equal(await Application.countDocuments(), 0);
});
test('empty list is a valid response', async () => {
  assert.deepEqual(
    (await request(app).get('/api/applications').expect(200)).body,
    { applications: [] },
  );
});
test('trims inputs and supplies optional defaults', async () => {
  const res = await request(app)
    .post('/api/applications')
    .send({ company: '  Acme  ', role: ' Intern ' })
    .expect(201);
  assert.equal(res.body.application.company, 'Acme');
  assert.equal(res.body.application.status, 'Saved');
  assert.equal(res.body.application.notes, '');
});
test('rejects missing fields, whitespace, invalid enum and oversized notes', async () => {
  for (const body of [
    {},
    { ...sample, company: '  ' },
    { ...sample, status: 'Unknown' },
    { ...sample, notes: 'x'.repeat(5001) },
  ])
    await request(app).post('/api/applications').send(body).expect(400);
  assert.equal(await Application.countDocuments(), 0);
});
test('rejects unsafe URLs and impossible dates', async () => {
  for (const body of [
    { ...sample, url: 'javascript:alert(1)' },
    { ...sample, url: 'not-a-url' },
    { ...sample, followUpDate: '2026-02-30' },
    { ...sample, appliedDate: 'yesterday' },
  ])
    await request(app).post('/api/applications').send(body).expect(400);
  await request(app)
    .post('/api/applications')
    .send({ ...sample, url: 'https://example.com/jobs/1' })
    .expect(201);
});
test('rejects unexpected fields and update operators', async () => {
  await request(app)
    .post('/api/applications')
    .send({ ...sample, $set: { status: 'Offer' } })
    .expect(400);
});
test('invalid and absent IDs return useful errors', async () => {
  await request(app)
    .put('/api/applications/not-an-id')
    .send(sample)
    .expect(400);
  await request(app).delete('/api/applications/not-an-id').expect(400);
  await request(app)
    .put('/api/applications/507f1f77bcf86cd799439011')
    .send(sample)
    .expect(404);
  await request(app)
    .delete('/api/applications/507f1f77bcf86cd799439011')
    .expect(404);
});
test('malformed JSON and unknown API routes are handled', async () => {
  await request(app)
    .post('/api/applications')
    .set('Content-Type', 'application/json')
    .send('{bad')
    .expect(400);
  await request(app).get('/api/unknown').expect(404);
});
test('rejects oversized payloads', async () => {
  await request(app)
    .post('/api/applications')
    .send({ ...sample, notes: 'x'.repeat(40000) })
    .expect(413);
});
test('blocks cross-origin mutations', async () => {
  await request(app)
    .post('/api/applications')
    .set('Origin', 'https://untrusted.example')
    .send(sample)
    .expect(403);
  await request(app)
    .post('/api/applications')
    .set('Origin', 'http://127.0.0.1:5173')
    .send(sample)
    .expect(201);
});
test('invalid update leaves stored record unchanged', async () => {
  const item = await Application.create(sample);
  await request(app)
    .put('/api/applications/' + item.id)
    .send({ ...sample, status: 'Invalid' })
    .expect(400);
  assert.equal((await Application.findById(item.id)).status, 'Applied');
});
