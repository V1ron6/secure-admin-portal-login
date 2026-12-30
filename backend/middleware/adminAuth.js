// Authentication (valid Cloudflare Access token) + authorization (email allowlist).
// Fails closed. Dependencies are injected so the rules can be tested in isolation.
const LOOPBACK = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);

module.exports = function createAdminAuth({ verify, allowedEmails, devEmail, log = console.log }) {
  const allowed = new Set(allowedEmails.map((e) => e.trim().toLowerCase()).filter(Boolean));

  return async function adminAuth(req, res, next) {
    const audit = (outcome, extra) =>
      log(JSON.stringify({ time: new Date().toISOString(), outcome, path: req.path, ...extra }));
    const deny = (reason, extra) => {
      audit('denied', { reason, ...extra });
      return res.status(404).json({ error: 'Not Found' });
    };

    let email;
    if (devEmail && LOOPBACK.has(req.socket.remoteAddress)) {
      email = devEmail;
    } else {
      const token = req.headers['cf-access-jwt-assertion'];
      if (!token) return deny('missing_token');
      try {
        ({ email } = await verify(token));
      } catch (err) {
        return deny('invalid_token', { detail: err.code || err.message });
      }
    }

    email = String(email || '').toLowerCase();
    if (!allowed.has(email)) return deny('not_authorized', { email });

    req.admin = { email };
    audit('allowed', { email });
    next();
  };
};
