const http = require('http');
const { findNonce, verify } = require('../pow');

const PORT = process.env.PORT || 3000;

function jsonResponse(res, obj, code = 200) {
  const body = JSON.stringify(obj);
  res.writeHead(code, { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) });
  res.end(body);
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', chunk => { data += chunk; });
    req.on('end', () => {
      try { resolve(JSON.parse(data || '{}')); } catch (e) { reject(e); }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/pow-challenge') {
    const prefix = `pow-server:${Date.now()}:sess:`;
    const difficulty = 4;
    return jsonResponse(res, { prefix, difficulty });
  }

  if (req.method === 'POST' && req.url === '/verify-proof') {
    try {
      const body = await readJson(req);
      const { prefix, nonce, difficulty } = body;
      if (typeof prefix !== 'string' || typeof nonce !== 'number' || typeof difficulty !== 'number') {
        return jsonResponse(res, { ok: false, error: 'invalid_payload' }, 400);
      }
      const ok = verify(prefix, nonce, difficulty);
      return jsonResponse(res, { ok });
    } catch (e) {
      return jsonResponse(res, { ok: false, error: 'bad_json' }, 400);
    }
  }

  // simple index page for humans
  if (req.method === 'GET' && req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('POW demo server. GET /pow-challenge  POST /verify-proof');
    return;
  }

  res.writeHead(404);
  res.end('Not found');
});

server.listen(PORT, () => {
  console.log(`POW demo server listening on http://localhost:${PORT}`);
});

process.on('SIGINT', () => { server.close(() => process.exit(0)); });
