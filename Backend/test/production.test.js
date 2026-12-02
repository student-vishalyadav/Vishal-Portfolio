import test from 'node:test';
import assert from 'node:assert/strict';
import { validateEnvironment } from '../src/config/env.js';
import { errorHandler } from '../src/middleware/error.middleware.js';
import { getAdminProjects, getAdminSkills } from '../src/controllers/admin.controller.js';

const base = {
  NODE_ENV: 'production',
  PORT: '5000',
  MONGODB_URI: 'mongodb://127.0.0.1:27017/portfolio_test',
  JWT_SECRET: 'a'.repeat(32),
  CLIENT_URL: 'https://portfolio.example',
  PUBLIC_SITE_URL: 'https://portfolio.example',
};

test('production configuration requires durable service settings and HTTPS origins', () => {
  assert.equal(validateEnvironment(base).valid, true);
  const result = validateEnvironment({ ...base, JWT_SECRET: 'short', CLIENT_URL: 'http://localhost:5173', PUBLIC_SITE_URL: '' });
  assert.equal(result.valid, false);
  assert.match(result.errors.join(' '), /JWT_SECRET/);
  assert.match(result.errors.join(' '), /CLIENT_URL/);
  assert.match(result.errors.join(' '), /PUBLIC_SITE_URL/);
});

test('MongoDB placeholder and missing database are rejected before connecting', () => {
  const placeholder = validateEnvironment({ ...base, MONGODB_URI: 'mongodb+srv://<connection-string>' });
  assert.equal(placeholder.valid, false);
  assert.match(placeholder.errors.join(' '), /placeholder/);
  assert.match(placeholder.errors.join(' '), /database name/);
  const noDatabase = validateEnvironment({ ...base, MONGODB_URI: 'mongodb+srv://user:secret@cluster.example/' });
  assert.equal(noDatabase.valid, false);
  assert.match(noDatabase.errors.join(' '), /database name/);
});

test('production error response does not reveal an internal exception', () => {
  const previous = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  const response = { headersSent: false, status(code) { this.statusCode = code; return this; }, json(body) { this.body = body; return this; } };
  const originalError = console.error;
  console.error = () => {};
  try {
    errorHandler(new Error('sensitive implementation detail'), { method: 'GET', path: '/api/test' }, response, () => {});
    assert.equal(response.statusCode, 500);
    assert.equal(response.body.message, 'An unexpected server error occurred.');
    assert.equal(response.body.stack, undefined);
    assert.doesNotMatch(JSON.stringify(response.body), /sensitive implementation detail/);
  } finally {
    console.error = originalError;
    if (previous === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previous;
  }
});

test('production HTTP readiness and browser origin restrictions', async () => {
  const previous = { NODE_ENV: process.env.NODE_ENV, CLIENT_URL: process.env.CLIENT_URL, PUBLIC_SITE_URL: process.env.PUBLIC_SITE_URL };
  process.env.NODE_ENV = 'production';
  process.env.CLIENT_URL = 'https://portfolio.example';
  process.env.PUBLIC_SITE_URL = 'https://portfolio.example';
  const { default: app } = await import('../src/app.js');
  const server = app.listen(0);
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    const live = await fetch(`${base}/api/live`);
    assert.equal(live.status, 200);
    assert.equal(live.headers.get('x-frame-options'), 'DENY');
    const health = await fetch(`${base}/api/health`);
    assert.equal(health.status, 503);
    assert.equal((await health.json()).database, 'unavailable');
    const denied = await fetch(`${base}/api/live`, { headers: { Origin: 'http://localhost:5173' } });
    assert.equal(denied.status, 403);
    const allowed = await fetch(`${base}/api/live`, { headers: { Origin: 'https://portfolio.example' } });
    assert.equal(allowed.status, 200);
    assert.equal(allowed.headers.get('access-control-allow-origin'), 'https://portfolio.example');
    const privateRoute = await fetch(`${base}/api/auth/me`);
    assert.equal(privateRoute.status, 401);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});

test('legacy admin collections refuse unavailable storage instead of returning sample data', async () => {
  for (const handler of [getAdminProjects, getAdminSkills]) {
    const response = { status(code) { this.statusCode = code; return this; }, json(body) { this.body = body; return this; } };
    await handler({}, response, (error) => { throw error; });
    assert.equal(response.statusCode, 503);
    assert.equal(response.body.success, false);
  }
});
