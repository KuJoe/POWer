const { findNonce, verify } = require('./pow');

(async () => {
  const difficulty = 4; // increase to make it slower
  console.log('Computing PoW with difficulty', difficulty);
  const res = await findNonce('power:', difficulty);
  console.log('Result:', res);
  console.log('Verified:', verify('power:', res.nonce, difficulty));
})();
