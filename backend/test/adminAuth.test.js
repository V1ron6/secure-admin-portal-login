const test = require('node:test');
const assert = require('node:assert');
const createAdminAuth = require('../middleware/adminAuth');

async function run({ headers = {}, ip = '9.9.9.9', verify, devEmail, emails = ['a@x.com'] } = {}) {
  let status = 200;
  const req = { headers, path: '/stats', socket: { remoteAddress: ip } };
  const res = { status(c) { status = c; return this; }, json() {} };
  const auth = createAdminAuth({
    verify: verify || (async () => { throw new Error('bad signature'); }),
    allowedEmails: emails, devEmail, log: () => {},
  });
  await auth(req, res, () => {});
  return status;
}
const token = { 'cf-access-jwt-assertion': 't' };
const as = (email) => async () => ({ email });

test('no token', async () => assert.equal(await run(), 404));
test('forged token', async () => assert.equal(await run({ headers: token }), 404));
test('spoofed IP headers', async () =>
  assert.equal(await run({ headers: { 'x-forwarded-for': '127.0.0.1', 'cf-connecting-ip': '127.0.0.1' } }), 404));
test('valid admin', async () => assert.equal(await run({ headers: token, verify: as('A@x.com') }), 200));
test('valid user, not admin', async () => assert.equal(await run({ headers: token, verify: as('b@x.com') }), 404));
test('token without email', async () => assert.equal(await run({ headers: token, verify: as(undefined) }), 404));
test('empty allowlist', async () =>
  assert.equal(await run({ headers: token, verify: as('a@x.com'), emails: [''] }), 404));
test('dev bypass is loopback only', async () => {
  assert.equal(await run({ devEmail: 'a@x.com' }), 404);
  assert.equal(await run({ devEmail: 'a@x.com', ip: '127.0.0.1' }), 200);
});
