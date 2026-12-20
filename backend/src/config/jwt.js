function getJwtConfiguration() {
  const secret = process.env.JWT_SECRET;
  if (typeof secret !== 'string' || secret.trim() === '') {
    const error = new Error('JWT_SECRET não está configurada.');
    error.code = 'JWT_CONFIG_ERROR';
    throw error;
  }

  const configuredExpiration = process.env.JWT_EXPIRES_IN;
  const expiresIn =
    typeof configuredExpiration === 'string' && configuredExpiration.trim() !== ''
      ? configuredExpiration.trim()
      : '2h';

  return { secret, expiresIn };
}

module.exports = { getJwtConfiguration };
