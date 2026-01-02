const { findNonce, verify } = require('../pow');

(async () => {
  const difficulty = 3;
  console.log('Running basic PoW test (difficulty', difficulty + ')');
  const res = await findNonce('test:', difficulty);
  if (!verify('test:', res.nonce, difficulty)) {
    console.error('Test failed');
    process.exit(1);
  }
  console.log('Test passed:', res);
})();
