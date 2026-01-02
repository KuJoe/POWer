#!/usr/bin/env php
<?php
// examples/example_client.php
// Runnable CLI example that simulates a client receiving a server challenge,
// computing a PoW proof (nonce + hash), and submitting it back for verification.
// Also includes commented snippets showing how to wire this up via AJAX/PHP.

function sha256($data) { return hash('sha256', (string)$data); }

function findNonce($prefix, $difficulty = 4) {
    $target = str_repeat('0', $difficulty);
    $nonce = 0;
    while (true) {
        $h = sha256($prefix . $nonce);
        if (strpos($h, $target) === 0) return ['nonce' => $nonce, 'hash' => $h];
        $nonce++;
        if ($nonce % 1000000 === 0) { usleep(0); }
    }
}

function verify($prefix, $nonce, $difficulty = 4) {
    $target = str_repeat('0', $difficulty);
    return strpos(sha256($prefix . $nonce), $target) === 0;
}

// --- Runnable simulation (CLI) ---
$difficulty = 4;
$prefix = 'pow-challenge:' . round(microtime(true) * 1000) . ':session-php-1:';

echo "Simulated server challenge:\n";
echo "  prefix = $prefix\n";
echo "  difficulty = $difficulty\n";

$proof = findNonce($prefix, $difficulty);
echo "Client computed proof:\n";
echo "  nonce = {$proof['nonce']}\n";
echo "  hash  = {$proof['hash']}\n";

$ok = verify($prefix, $proof['nonce'], $difficulty);
echo "Server verification result: " . ($ok ? "true" : "false") . "\n";

// --- Browser integration (same flow as JS example) ---
// Browser-side: request a challenge from your server (e.g. GET /pow-challenge.php)
// which returns JSON: { prefix: "...", difficulty: 4 }
// The browser computes the proof (requires bundling a JS PoW solver) and posts
// the proof to your verification endpoint (e.g. POST /verify-proof.php).

/*
// Example browser snippet (fetch):
const challengeRes = await fetch('/pow-challenge.php');
const { prefix, difficulty } = await challengeRes.json();
const proof = await findNonce(prefix, difficulty); // requires client-side implementation
const verifyRes = await fetch('/verify-proof.php', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ prefix, nonce: proof.nonce, difficulty })
});
const verifyJson = await verifyRes.json();
if (verifyJson.ok) { // proceed }
*/

// --- PHP verification endpoint example (verify-proof.php) ---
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

?>
