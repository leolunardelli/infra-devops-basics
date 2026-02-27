const { describe, it } = require('node:test');
const assert = require('node:assert');
const http = require('node:http');

const BASE_URL = process.env.API_URL || 'http://localhost:3000';

function fetch(path, options = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const req = http.request(url, {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    }, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });
    req.on('error', reject);
    if (options.body) {
      req.write(JSON.stringify(options.body));
    }
    req.end();
  });
}

describe('Health Check', () => {
  it('GET /api/health should return healthy status', async () => {
    const { status, body } = await fetch('/api/health');
    assert.strictEqual(status, 200);
    assert.strictEqual(body.status, 'healthy');
    assert.ok(body.uptime >= 0);
    assert.ok(body.timestamp);
    assert.ok(body.version);
  });

  it('GET /api/health should include database status', async () => {
    const { body } = await fetch('/api/health');
    assert.ok(['connected', 'disconnected'].includes(body.database));
  });

  it('GET /api/health should include memory info', async () => {
    const { body } = await fetch('/api/health');
    assert.ok(body.memory);
    assert.ok(body.memory.rss);
    assert.ok(body.memory.heapUsed);
  });
});

describe('Root endpoint', () => {
  it('GET / should return API info', async () => {
    const { status, body } = await fetch('/');
    assert.strictEqual(status, 200);
    assert.strictEqual(body.name, 'Infra DevOps Basics API');
    assert.ok(body.endpoints.length > 0);
  });
});

describe('Items CRUD', () => {
  let createdItemId;

  it('POST /api/items should create an item', async () => {
    const { status, body } = await fetch('/api/items', {
      method: 'POST',
      body: { name: 'Test Item', description: 'Created by test' },
    });
    assert.strictEqual(status, 201);
    assert.ok(body.id);
    assert.strictEqual(body.name, 'Test Item');
    createdItemId = body.id;
  });

  it('POST /api/items should reject empty name', async () => {
    const { status } = await fetch('/api/items', {
      method: 'POST',
      body: { name: '' },
    });
    assert.strictEqual(status, 400);
  });

  it('GET /api/items should list items', async () => {
    const { status, body } = await fetch('/api/items');
    assert.strictEqual(status, 200);
    assert.ok(Array.isArray(body));
  });

  it('GET /api/items/:id should return specific item', async () => {
    if (!createdItemId) return;
    const { status, body } = await fetch(`/api/items/${createdItemId}`);
    assert.strictEqual(status, 200);
    assert.strictEqual(body.name, 'Test Item');
  });

  it('GET /api/items/99999 should return 404', async () => {
    const { status } = await fetch('/api/items/99999');
    assert.strictEqual(status, 404);
  });

  it('DELETE /api/items/:id should delete item', async () => {
    if (!createdItemId) return;
    const { status, body } = await fetch(`/api/items/${createdItemId}`, {
      method: 'DELETE',
    });
    assert.strictEqual(status, 200);
    assert.strictEqual(body.message, 'Item deleted');
  });
});
