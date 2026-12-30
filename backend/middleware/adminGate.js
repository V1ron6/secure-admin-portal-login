const adminGate = (req, res, next) => {
  const allowedIps = (process.env.ADMIN_ALLOWED_IPS || '')
    .split(',')
    .map((ip) => ip.trim())
    .filter(Boolean);

  const forwarded = (req.headers['x-forwarded-for'] || '').split(',').map((ip) => ip.trim());
  const clientIp = req.headers['cf-connecting-ip'] || forwarded[forwarded.length - 1] || req.ip;

  const edgeSecret = req.headers['x-admin-edge-secret'];
  const validSecret = process.env.ADMIN_EDGE_SECRET;

  const isNetworkAllowed =
    (validSecret && edgeSecret === validSecret) || allowedIps.includes(clientIp);

  if (!isNetworkAllowed) {
    return res.status(404).json({ error: 'Not Found' });
  }

  const adminToken = req.headers['authorization']?.replace('Bearer ', '');
  if (adminToken !== process.env.ADMIN_API_TOKEN) {
    return res.status(403).json({ error: 'Forbidden: Invalid admin credentials' });
  }

  next();
};

module.exports = adminGate;
