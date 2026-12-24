function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (secret && secret.trim().length > 0) {
    return secret;
  }

  throw new Error('JWT_SECRET ortam degiskeni zorunludur (.env).');
}

module.exports = { getJwtSecret };
