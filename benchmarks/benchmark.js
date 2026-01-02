#!/usr/bin/env node
const { sha256, findNonce } = require('../pow');

function parseArgs() {
  const argv = process.argv.slice(2);
  const opts = { mode: 'both', iterations: 100000, difficulty: 3, runs: 3 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--mode' && argv[i+1]) { opts.mode = argv[++i]; }
    else if (a === '--iterations' && argv[i+1]) { opts.iterations = Number(argv[++i]); }
    else if (a === '--difficulty' && argv[i+1]) { opts.difficulty = Number(argv[++i]); }
    else if (a === '--runs' && argv[i+1]) { opts.runs = Number(argv[++i]); }
    else if (a === '--help' || a === '-h') {
      console.log('Usage: node benchmark.js [--mode raw|pow|both] [--iterations N] [--difficulty D] [--runs R]');
      process.exit(0);
    }
  }
  return opts;
}

function now() { return Date.now(); }

async function benchRaw(iterations) {
  const prefix = 'bench-raw:';
  const start = now();
  for (let i = 0; i < iterations; i++) {
    sha256(prefix + i);
  }
  const ms = now() - start;
  const hps = iterations / (ms / 1000);
  console.log(`Raw hashing: ${iterations} hashes in ${ms} ms -> ${hps.toFixed(2)} H/s`);
}

async function benchPow(runs, difficulty) {
  console.log(`Starting PoW benchmark: ${runs} runs @ difficulty ${difficulty}`);
  const times = [];
  for (let r = 0; r < runs; r++) {
    const prefix = `bench-pow:${r}:${Date.now()}:`;
    const start = now();
    const res = await findNonce(prefix, difficulty);
    const ms = now() - start;
    times.push(ms);
    console.log(`  Run ${r+1}: nonce=${res.nonce} time=${ms} ms hash=${res.hash}`);
  }
  const avg = times.reduce((a,b) => a + b, 0) / times.length;
  console.log(`Average PoW time: ${avg.toFixed(2)} ms`);
}

(async function main(){
  const opts = parseArgs();
  if (opts.mode === 'raw' || opts.mode === 'both') await benchRaw(opts.iterations);
  if (opts.mode === 'pow' || opts.mode === 'both') await benchPow(opts.runs, opts.difficulty);
})();
