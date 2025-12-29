const { generateKeyPair, exportPKCS8, exportJWK } = require('jose');

(async () => {
  const keys = await generateKeyPair('RS256');
  const privateKey = await exportPKCS8(keys.privateKey);
  const publicKey = await exportJWK(keys.publicKey);
  const jwks = JSON.stringify({ keys: [{ use: 'sig', ...publicKey }] });

  // Format private key with spaces instead of newlines (as Convex expects)
  const formattedPrivateKey = privateKey.trimEnd().replace(/\n/g, ' ');

  console.log('JWT_PRIVATE_KEY=' + formattedPrivateKey);
  console.log('---SEPARATOR---');
  console.log('JWKS=' + jwks);
})();
