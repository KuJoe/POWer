Browser demo
=============

Open `examples/web/index.html` in a modern browser to run a simple in-page PoW demo.

Notes:

- The demo uses the Web Crypto Subtle API for SHA-256 and performs the nonce search in small batches to keep the UI responsive.
- For local testing, simply open the file in your browser (some browsers allow `file://` access). For the most consistent results, serve the directory with a static server, e.g.:

```bash
# from repository root
python3 -m http.server 8000
# then open http://localhost:8000/examples/web/index.html
```

- The demo is intentionally minimal — in production you'd request a server-issued `prefix` and submit the `nonce` back to the server for verification.
