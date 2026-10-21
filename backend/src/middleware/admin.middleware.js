const adminMiddleware = (req, res, next) => {
  try {
    if (!req.user || req.user.role !== "admin") {
      return res.status(403).json({
        message: "Forbidden: Admin access required",
      });
    }
    next();
  } catch (error) {
    return res.status(500).json({
      message: "Server error in admin middleware",
    });
  }
};

module.exports = adminMiddleware;
