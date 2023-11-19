import assert from 'node:assert/strict';
import { once } from 'node:events';
import http from 'node:http';
import { proxy } from './tool.mjs';
const upstream = http.createServer((request, response) => response.end(request.url));
upstream.listen(0, '127.0.0.1');
await once(upstream, 'listening');
const server = proxy(upstream.address().port).listen(0, '127.0.0.1');
await once(server, 'listening');
try {
  const base = 'http://127.0.0.1:' + server.address().port;
  const response = await fetch(base + '/fixture?kind=small');
  assert.equal(await response.text(), '/fixture?kind=small');
  assert.equal((await fetch(base, { method: 'POST' })).status, 400);
} finally {
  server.close();
  upstream.close();
}
