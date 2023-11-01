import http from 'node:http';
http.createServer((_request, response) => response.end('fixture response\n')).listen(8080, '127.0.0.1');
