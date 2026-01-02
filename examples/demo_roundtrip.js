const http = require('http');
const { findNonce } = require('../pow');

function getJson(path) {
  return new Promise((resolve, reject) => {
    http.get({ hostname: '127.0.0.1', port: 3000, path, agent: false }, res => {
      let buf = '';
      res.on('data', c => buf += c);
      res.on('end', () => { try { resolve(JSON.parse(buf || '{}')); } catch (e) { reject(e); } });
    }).on('error', reject);
  });
}

function postJson(path, obj) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify(obj);
    const req = http.request({ hostname: '127.0.0.1', port: 3000, path, method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } }, res => {
      let buf = '';
      res.on('data', c => buf += c);
      res.on('end', () => { try { resolve(JSON.parse(buf || '{}')); } catch (e) { reject(e); } });
    });
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

(async () => {
  console.log('Requesting challenge from demo server...');
  const challenge = await getJson('/pow-challenge');
  console.log('Challenge:', challenge);

  console.log('Computing proof (this may take a moment)...');
  const proof = await findNonce(challenge.prefix, challenge.difficulty);
  console.log('Computed proof:', proof);

  console.log('Submitting proof to server for verification...');
  const verifyRes = await postJson('/verify-proof', { prefix: challenge.prefix, nonce: proof.nonce, difficulty: challenge.difficulty });
  console.log('Server verification response:', verifyRes);
})();
