import { pathToFileURL } from 'node:url';
import http from 'node:http';

export function port(value) {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1024 || number > 65535) throw new RangeError('Invalid fixture port');
  return number;
}

export function proxy(upstream) {
  const upstreamPort = port(upstream);
  return http.createServer((request, response) => {
    if (request.method !== 'GET' || !request.url?.startsWith('/') || request.url.startsWith('//')) {
      response.writeHead(400).end('Expected a local GET path');
      return;
    }
    const outgoing = http.get({ hostname: '127.0.0.1', port: upstreamPort, path: request.url, timeout: 1500 }, incoming => {
      const chunks = [];
      let bytes = 0;
      incoming.on('data', chunk => {
        bytes += chunk.length;
        if (bytes > 65536) incoming.destroy(new Error('Fixture response too large'));
        else chunks.push(chunk);
      });
      incoming.on('end', () => response.writeHead(incoming.statusCode || 502).end(Buffer.concat(chunks)));
      incoming.on('error', () => response.writeHead(502).end('Fixture response failed'));
    });
    outgoing.on('timeout', () => outgoing.destroy());
    outgoing.on('error', () => {
      if (!response.headersSent) response.writeHead(502).end('Fixture upstream unavailable');
    });
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const listener = port(process.argv[2]);
  const upstream = port(process.argv[3]);
  if (listener === upstream) throw new Error('Choose distinct listener and upstream ports');
  proxy(upstream).listen(listener, '127.0.0.1', () => console.log('Fixture listening on 127.0.0.1:' + listener));
}
