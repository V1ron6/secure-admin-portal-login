import { createRemoteJWKSet, jwtVerify } from 'jose';

let jwks;

export default async function proxy(request) {
  const teamDomain = process.env.CF_ACCESS_TEAM_DOMAIN;
  const audience = process.env.CF_ACCESS_AUD;
  const token = request.headers.get('cf-access-jwt-assertion');
  const notFound = () => new Response('Not Found', { status: 404 });

  if (!teamDomain || !audience || !token) return notFound();
  try {
    jwks ??= createRemoteJWKSet(new URL(`${teamDomain}/cdn-cgi/access/certs`));
    await jwtVerify(token, jwks, {
      issuer: teamDomain, audience, algorithms: ['RS256'], requiredClaims: ['exp'],
    });
  } catch {
    return notFound();
  }
}
