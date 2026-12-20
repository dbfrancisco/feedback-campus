function authorizeRole(...allowedProfiles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Autenticação necessária.' });
    }

    if (!allowedProfiles.includes(req.user.perfil)) {
      return res.status(403).json({ message: 'Permissão insuficiente.' });
    }

    return next();
  };
}

module.exports = authorizeRole;
