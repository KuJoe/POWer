const crypto = require('crypto');

function sha256(data) {
  return crypto.createHash('sha256').update(String(data)).digest('hex');
}

async function findNonce(prefix, difficulty = 4) {
  // difficulty = number of leading hex zeros required
  const target = '0'.repeat(difficulty);
  let nonce = 0;
  while (true) {
    const h = sha256(prefix + nonce);
    if (h.startsWith(target)) return { nonce, hash: h };
    nonce++;
    if (nonce % 1000000 === 0) await new Promise((r) => setImmediate(r));
  }
}

function verify(prefix, nonce, difficulty = 4) {
  return sha256(prefix + nonce).startsWith('0'.repeat(difficulty));
}

module.exports = { sha256, findNonce, verify };
