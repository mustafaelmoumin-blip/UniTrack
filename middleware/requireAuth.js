// Keep planner pages public while protecting every write operation.
function requireAuth(req, res, next) {
  if (!req.session.user) {
    return res.redirect('/?signin=required');
  }

  next();
}

module.exports = requireAuth;
