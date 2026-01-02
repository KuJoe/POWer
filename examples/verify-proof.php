<?php
// examples/verify-proof.php
header('Content-Type: application/json');

$data = json_decode(file_get_contents('php://input'), true);
if (!isset($data['prefix'], $data['nonce'], $data['difficulty'])) {
    echo json_encode(['ok' => false, 'error' => 'missing_fields']);
    exit;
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
