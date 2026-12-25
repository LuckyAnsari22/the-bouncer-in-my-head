import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

test('the local server survives a malformed address and keeps to its own folder', async () => {
  const port = 20000 + Math.floor(Math.random() * 20000), s = spawn(process.execPath, [fileURLToPath(new URL('../tools/serve.js', import.meta.url))], { env: { ...process.env, PORT: port } });
  try {
    await once(s.stdout, 'data'); const status = async (path) => (await fetch(`http://localhost:${port}${path}`)).status;
    assert.equal(await status('/%'), 404); assert.equal(await status('/..%2f..%2fnope'), 404); assert.equal(await status('/'), 200);
  } finally { s.kill(); }
});
