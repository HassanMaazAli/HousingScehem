export function requireAdmin(req, res, next) {
  const providedKey = req.headers['x-admin-key'];
  const expectedKey = process.env.ADMIN_API_KEY;

  if (!expectedKey || providedKey !== expectedKey) {
    return res.status(403).json({ message: 'Forbidden: Invalid admin key.' });
  }

  return next();
}