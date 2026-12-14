const test = require('node:test');
const assert = require('node:assert');
const app = require('../server');

test('application responds', async () => {
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    assert.strictEqual((await fetch(`${base}/health`)).status, 200);
    assert.strictEqual((await (await fetch(`${base}/version`)).json()).version, '1.0.0');
  } finally {
    server.close();
  }
});
