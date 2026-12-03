export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "User not authenticated" });
    }

    const normalizedUserRole = req.user.role.toUpperCase();
    const normalizedAllowedRoles = roles.map((r) => r.toUpperCase());

    if (!normalizedAllowedRoles.includes(normalizedUserRole)) {
      return res.status(403).json({
        message: `Forbidden: Access denied for role '${req.user.role}'. Required roles: ${roles.join(", ")}`
      });
    }

    next();
  };
};
