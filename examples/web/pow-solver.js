// Browser-friendly PoW solver using Web Crypto Subtle API
// Exposes: findNonce(prefix, difficulty, onProgress) and verify(prefix, nonce, difficulty)

async function sha256Hex(data) {
  const enc = new TextEncoder();
  const buf = enc.encode(String(data));
  const hashBuf = await crypto.subtle.digest('SHA-256', buf);
  const bytes = new Uint8Array(hashBuf);
  let hex = '';
  for (let b of bytes) hex += b.toString(16).padStart(2, '0');
  return hex;
}

async function findNonce(prefix, difficulty = 4, onProgress) {
  const target = '0'.repeat(difficulty);
  let nonce = 0;
  const batch = 1000;
  const start = performance.now();
  while (true) {
    for (let i = 0; i < batch; i++) {
      const h = await sha256Hex(prefix + (nonce + i));
      if (h.startsWith(target)) {
        return { nonce: nonce + i, hash: h, timeMs: performance.now() - start };
      }
    }
    nonce += batch;
    if (onProgress) onProgress(nonce);
    // Allow UI to update
    await new Promise(r => setTimeout(r, 0));
  }
}

async function verify(prefix, nonce, difficulty = 4) {
  const h = await sha256Hex(prefix + nonce);
  return h.startsWith('0'.repeat(difficulty));
}

// UMD-style export for use in browsers
window.POWSolver = { findNonce, verify, sha256Hex };
