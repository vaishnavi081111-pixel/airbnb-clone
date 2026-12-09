
const hostOnly = (req, res, next) => {
  if (req.user && req.user.role === "host") {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: "Access denied. Only hosts can perform this action.",
  });
};

module.exports = { hostOnly };
