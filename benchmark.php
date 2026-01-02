#!/usr/bin/env php
<?php
// POWer benchmark.php
// Usage: php benchmark.php [--mode raw|pow|both] [--iterations N] [--difficulty D] [--runs R]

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

function parseArgs($argv) {
    $opts = ['mode' => 'both', 'iterations' => 100000, 'difficulty' => 3, 'runs' => 3];
    array_shift($argv);
    for ($i = 0; $i < count($argv); $i++) {
        $a = $argv[$i];
        if ($a === '--mode' && isset($argv[$i+1])) { $opts['mode'] = $argv[++$i]; }
        else if ($a === '--iterations' && isset($argv[$i+1])) { $opts['iterations'] = (int)$argv[++$i]; }
        else if ($a === '--difficulty' && isset($argv[$i+1])) { $opts['difficulty'] = (int)$argv[++$i]; }
        else if ($a === '--runs' && isset($argv[$i+1])) { $opts['runs'] = (int)$argv[++$i]; }
        else if ($a === '--help' || $a === '-h') {
            echo "Usage: php benchmark.php [--mode raw|pow|both] [--iterations N] [--difficulty D] [--runs R]\n";
            exit(0);
        }
    }
    return $opts;
}

function now_ms() { return microtime(true) * 1000.0; }

function benchRaw($iterations) {
    $prefix = 'bench-raw:';
    $start = now_ms();
    for ($i = 0; $i < $iterations; $i++) {
        sha256($prefix . $i);
    }
    $ms = now_ms() - $start;
    $hps = $iterations / ($ms / 1000.0);
    echo sprintf("Raw hashing: %d hashes in %d ms -> %.2f H/s\n", $iterations, (int)$ms, $hps);
}

function benchPow($runs, $difficulty) {
    echo "Starting PoW benchmark: $runs runs @ difficulty $difficulty\n";
    $times = [];
    for ($r = 0; $r < $runs; $r++) {
        $prefix = "bench-pow:$r:" . microtime(true) . ":";
        $start = now_ms();
        $res = findNonce($prefix, $difficulty);
        $ms = now_ms() - $start;
        $times[] = $ms;
        printf("  Run %d: nonce=%d time=%d ms hash=%s\n", $r+1, $res['nonce'], (int)$ms, $res['hash']);
    }
    $avg = array_sum($times) / count($times);
    echo sprintf("Average PoW time: %.2f ms\n", $avg);
}

$opts = parseArgs($argv);
if ($opts['mode'] === 'raw' || $opts['mode'] === 'both') benchRaw($opts['iterations']);
if ($opts['mode'] === 'pow' || $opts['mode'] === 'both') benchPow($opts['runs'], $opts['difficulty']);

// exit

?>
