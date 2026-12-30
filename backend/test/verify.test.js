const test = require('node:test');
const assert = require('node:assert');
const { generateKeyPair, SignJWT } = require('jose');
const createVerifier = require('../verify');

const teamDomain = 'https://team.example.com';
const audience = 'aud-1';

async function setup() {
  const { publicKey, privateKey } = await generateKeyPair('RS256');
  const verify = createVerifier({ teamDomain, audience, keys: publicKey });
  const sign = ({ iss = teamDomain, aud = audience, exp = '5m', key = privateKey } = {}) =>
    new SignJWT({ email: 'a@x.com' }).setProtectedHeader({ alg: 'RS256' })
      .setIssuer(iss).setAudience(aud).setExpirationTime(exp).sign(key);
  return { verify, sign };
}

test('accepts a valid token', async () => {
  const { verify, sign } = await setup();
  assert.equal((await verify(await sign())).email, 'a@x.com');
});

test('rejects wrong issuer, audience, expiry and key', async () => {
  const { verify, sign } = await setup();
  const other = await generateKeyPair('RS256');
  const bad = [{ iss: 'https://evil.example.com' }, { aud: 'other' }, { exp: '-1m' }, { key: other.privateKey }];
  for (const options of bad) await assert.rejects(verify(await sign(options)));
});
