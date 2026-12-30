const { createRemoteJWKSet, jwtVerify } = require('jose');

module.exports = function createVerifier({ teamDomain, audience }) {
  const jwks = createRemoteJWKSet(new URL(`${teamDomain}/cdn-cgi/access/certs`));
  return async (token) => {
    const { payload } = await jwtVerify(token, jwks, {
      issuer: teamDomain,
      audience,
      algorithms: ['RS256'],
      requiredClaims: ['exp'],
    });
    return payload;
  };
};
