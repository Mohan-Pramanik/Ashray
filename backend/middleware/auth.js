exports.requireAuth = (req, res, next) => {
  if (req.session && req.session.isLoggedIn) return next();
  return res.status(401).json({ errors: ['Please log in to continue'] });
};

exports.requireHost = (req, res, next) => {
  if (req.session?.user?.userType === 'host') return next();
  return res.status(403).json({ errors: ['Only hosts can do this'] });
};
