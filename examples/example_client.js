const { findNonce, verify } = require('../pow');

// This file contains two things:
// 1) A small runnable Node example that simulates a client receiving a challenge
//    from a server, computing the PoW proof, and submitting it back.
// 2) Commented integration snippets showing how to use the PoW "CAPTCHA" in a
//    browser-based JavaScript app and how to verify the proof from a PHP AJAX
//    endpoint on the server.

(async () => {
  // --- Runnable simulation (Node) ---
  // Simulate server-issued challenge
  const difficulty = 4; // control difficulty (higher => slower)
  const prefix = `pow-challenge:${Date.now()}:session-123:`; // server-provided prefix

  console.log('Simulated server challenge:');
  console.log('  prefix =', prefix);
  console.log('  difficulty =', difficulty);

  // Client: compute PoW proof (nonce + hash)
  const proof = await findNonce(prefix, difficulty);
  console.log('Client computed proof:', proof);

  // Client: submit proof to server (here we simulate verification locally)
  const serverAccepts = verify(prefix, proof.nonce, difficulty);
  console.log('Server verification result:', serverAccepts);

  // --- Browser integration (copy into your frontend code) ---
  // Example (using fetch). In the browser you must ship a PoW implementation
  // (either by bundling `findNonce` into your client bundle or exposing it as
  // a small script). The flow:
  // 1. Client requests a challenge from server: GET /pow-challenge -> { prefix, difficulty }
  // 2. Client computes proof: await findNonce(prefix, difficulty)
  // 3. Client posts proof to server: POST /verify-proof { prefix, nonce, difficulty }
  // 4. Server verifies and responds with success/failure.
  // Example browser snippet:
  /*
  // Request challenge
  const challengeRes = await fetch('/pow-challenge');
  const { prefix, difficulty } = await challengeRes.json();

  // Compute proof (this requires bundling the findNonce implementation to the browser)
  const proof = await findNonce(prefix, difficulty);

  // Submit proof
  const verifyRes = await fetch('/verify-proof', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prefix, nonce: proof.nonce, difficulty })
  });
  const verifyJson = await verifyRes.json();
  if (verifyJson.ok) {
    // Allow action (e.g., form submit)
  } else {
    // Show error / request new challenge
  }
  */

  // --- PHP server verification endpoint (AJAX) ---
  // Example PHP endpoint (store as verify-proof.php or mount in your app):
  /*
  <?php
  header('Content-Type: application/json');
  $data = json_decode(file_get_contents('php://input'), true);
  if (!isset($data['prefix'], $data['nonce'], $data['difficulty'])) {
    echo json_encode(['ok' => false, 'error' => 'missing_fields']); exit;
  }
  $prefix = (string)$data['prefix'];
  $nonce = (int)$data['nonce'];
  $difficulty = (int)$data['difficulty'];

  function sha256($d) { return hash('sha256', (string)$d); }
  function verify_pow($prefix, $nonce, $difficulty) {
    $target = str_repeat('0', $difficulty);
    return strpos(sha256($prefix . $nonce), $target) === 0;
  }

  $ok = verify_pow($prefix, $nonce, $difficulty);
  echo json_encode(['ok' => $ok]);
  ?>
  */

  // Client AJAX example (fetch) to call the PHP endpoint from the browser:
  /*
  const res = await fetch('/verify-proof.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prefix, nonce: proof.nonce, difficulty })
  });
  const json = await res.json();
  console.log('Server verification:', json);
  */

})();
