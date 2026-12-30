export default function proxy(request) {
  const cfAccessJwt = request.headers.get('cf-access-jwt-assertion');
  const allowedIps = (process.env.ADMIN_ALLOWED_IPS || '')
    .split(',')
    .map((ip) => ip.trim())
    .filter(Boolean);

  const clientIp = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const isAuthorized = Boolean(cfAccessJwt) || allowedIps.includes(clientIp);

  if (!isAuthorized) {
    return new Response('Not Found', { status: 404 });
  }
}
