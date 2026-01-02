POWer
=====

POWer is a small, dependency-light Proof-of-Work (PoW) helper library. It provides simple functions to compute and verify a PoW nonce using
SHA-256. This repository is intended to make the PoW component reusable as a standalone
module or as a reference implementation for integrating client-side or server-side
anti-abuse measures.

Highlights
----------

- Minimal, pure-Node implementation using the built-in `crypto` module.
- Supports asynchronous nonce search with cooperative yielding for long runs.
- Easy-to-use API: `findNonce(prefix, difficulty)` and `verify(prefix, nonce, difficulty)`.
- Example client and a small test harness included.

Table of Contents
-----------------

- Installation
- Quick Start
- API Reference
- Example
- Tuning & Performance
- Integration Notes
- Security Considerations
- Development & Tests
- License

Installation
------------

Clone the repository and install nothing (Node's built-in `crypto` is the only
requirement). If you plan to publish or use `npm` scripts, run:

```bash
# from repository root
cd POWer
# (optional) initialize or install deps if you add them later
npm install
```

Quick Start
-----------

Run the included example which computes a small PoW and verifies it:

```bash
node example_client.js
```

Or consume the module from your Node project:

```js
const { findNonce, verify } = require('./POWer');

(async () => {
  const difficulty = 4;
  const { nonce, hash } = await findNonce('my-prefix:', difficulty);
  console.log('nonce', nonce, 'hash', hash);
  console.log('verified', verify('my-prefix:', nonce, difficulty));
})();
```

API Reference
-------------

- `async findNonce(prefix, difficulty = 4)`
  - Searches for an integer `nonce` such that `sha256(prefix + nonce)` begins with
    `difficulty` leading hexadecimal zero characters (e.g. difficulty=4 → '0000').
  - Returns an object: `{ nonce, hash }` where `hash` is the hex SHA-256 digest.
  - The search yields to the event loop every 1,000,000 iterations to avoid
    blocking long-running processes.

- `verify(prefix, nonce, difficulty = 4)`
  - Deterministically verifies that `sha256(prefix + nonce)` meets the same
    difficulty condition and returns `true` / `false`.

Implementation Notes
--------------------

- The module uses Node's `crypto.createHash('sha256')` for hashing. The difficulty
  is expressed in hexadecimal leading zero characters rather than bit-targets for
  simplicity. For higher fidelity PoW (e.g., fine-grained difficulty), convert to
  a numeric target.
- The search loop uses `setImmediate` via `await new Promise(r => setImmediate(r))`
  to cooperatively yield on large runs to keep the Node event loop responsive.

Example
-------

See `example_client.js` for a minimal runnable example computing and verifying
a PoW nonce. Useful parameters to try:

- `difficulty` — increase to make the search harder (and slower).
- `prefix` — make this message- or session-specific to avoid replay.

Tuning & Performance
--------------------

- Difficulty: Each additional hexadecimal leading zero increases expected work
  by ~16×. For quick local tests use 3–5, for production consider a value tuned
  to the expected client CPU and acceptable latency.
- Parallelism: `findNonce` is single-threaded — for high-throughput PoW generation
  consider using `worker_threads` or spawning multiple processes to search in
  different nonce ranges.

Benchmark
---------

This repository includes `benchmarks/benchmark.js`, a small script to measure raw hashing
throughput and end-to-end PoW search times. Example usage:

```bash
# Run raw hashing + PoW benchmark (defaults)
node benchmarks/benchmark.js

# Only PoW benchmark with 5 runs at difficulty 3
node benchmarks/benchmark.js --mode pow --difficulty 3 --runs 5
```

Sample PoW benchmark output (measured on a development machine):

```
Starting PoW benchmark: 5 runs @ difficulty 5
  Run 1: nonce=58537 time=44 ms hash=0000085053999c812c9bfb8d998123c5bc89786701ca443318e2714e3ed4037f
  Run 2: nonce=407060 time=234 ms hash=000007b391030c51a1d1bda01c9554adbb578a34d7d17eb6c358bacf9466b348
  Run 3: nonce=2134444 time=1201 ms hash=00000c94b2a868d8547efc992e791163ceec953ead175160a85e29aff27dd2f1
  Run 4: nonce=1395772 time=787 ms hash=0000046f110f88f7f8836583a905136a7533bee8210ed25370f17cf3b80dd90b
  Run 5: nonce=2296635 time=1310 ms hash=00000750e70ae5e29bb741da98f27b94507b53e751367e15d7bc51114af8fad2
Average PoW time: 715.20 ms
```

Use the `benchmark` npm script added to `package.json`:

```bash
npm run benchmark
```

PHP benchmark
-------------

A PHP-compatible benchmark script is provided as `benchmarks/benchmark.php` for environments
where PHP is preferred or to compare runtime performance across platforms. Run
directly with PHP:

```bash
php benchmarks/benchmark.php --mode pow --difficulty 3 --runs 5
```

Or via the npm wrapper added to `package.json`:

```bash
npm run benchmark:php -- --mode pow --difficulty 3 --runs 5
```

Sample PHP run (low difficulty) on a development machine:

```
Starting PoW benchmark: 2 runs @ difficulty 3
  Run 1: nonce=2250 time=0 ms hash=000f4408b97abe0c69001c327a20a70ef564643e854e8dbb942100c52477a512
  Run 2: nonce=1069 time=0 ms hash=000fac4ba16448c27c3a0a468b0d96135d1fd3afdb78cafdc87fc16e9ead7e81
Average PoW time: 0.44 ms
```

Integration Notes
-----------------

- Use a server-issued `prefix` (nonce seed) per request or per time window to
  prevent precomputation and replay attacks.
- Verify PoW server-side using `verify()` before performing expensive operations.
- Include client metadata (timestamp, client ID) in the `prefix` if you need
  stronger anti-replay guarantees.

Security Considerations
-----------------------

- PoW is a deterrent, not a complete defense. Determined attackers with access
  to significant compute (botnets) can still generate PoW at scale.
- Avoid using PoW as the only throttling mechanism. Combine with rate limiting,
  authentication, and anomaly detection for robust protection.

Development & Tests
-------------------

- `examples/example_client.js` — runnable Node example (simulation).
- `test/pow.test.js` — tiny test harness that computes and verifies a PoW at
  low difficulty; run with `node test/pow.test.js`.

Demo server & examples
----------------------

This repository includes small demo components to exercise a complete client→server
flow for the PoW CAPTCHA. Run these from the repository root.

- Start the Node demo server (provides `/pow-challenge` and `/verify-proof`):

```bash
# in one terminal
node examples/server.js
```

- Run the Node round-trip demo client which GETs a challenge, computes a proof, and POSTs it back:

```bash
node examples/demo_roundtrip.js
```

- Run the PHP CLI example client (simulates server challenge + local verification):

```bash
php examples/example_client.php
```

- Run the standalone PHP verification endpoint with the PHP builtin server (serve repository root):

```bash
# from repository root
php -S 127.0.0.1:8000
# then POST to http://127.0.0.1:8000/examples/verify-proof.php
```

- Example `curl` submission to the PHP endpoint (replace values):

```bash
curl -X POST http://127.0.0.1:8000/examples/verify-proof.php \
  -H "Content-Type: application/json" \
  -d '{"prefix":"pow-server:...","nonce":1234,"difficulty":4}'
```

Notes
-----

- The browser integration requires bundling or shipping a client-side PoW solver (e.g. by bundling `findNonce` into your front-end bundle). For demonstration we use Node examples that call the same `findNonce` implementation.
- Use the `examples/server.js` only for local testing; in production, expose a challenge endpoint from your server/app framework and verify proofs server-side.

Web demo
--------

A minimal static browser demo is included under `examples/web/`:

- Open [examples/web/index.html](examples/web/index.html) in your browser or serve the repo (recommended) and open the page. Example serve command:

```bash
# from repository root
python3 -m http.server 8000
# then open http://localhost:8000/examples/web/index.html
```

The web demo uses the Web Crypto API and `examples/web/pow-solver.js` to compute PoW in the browser and is intended for local experimentation only.

Future improvements
-------------------

- Add optional bit-target difficulty instead of hex-leading-zeroes.
- Expose a streaming API to receive progress updates and estimated completion
  time for UI integration.
- Add TypeScript types and CI-backed unit tests.

License
-------

This code is provided under the MIT License. See the LICENSE file in the
project root for full details.

Contributing
------------

Contributions, issues and feature requests are welcome — please open an issue
or pull request on the parent repository.

