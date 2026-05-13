const jwt = require("jsonwebtoken");
const ApiError = require("../utils/ApiError");

const authMiddleware = (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    throw new ApiError(401, "Missing or invalid Authorization header");
  }

  const token = header.split(" ")[1];
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new ApiError(500, "Server misconfiguration: JWT_SECRET missing");
  }

  try {
    const payload = jwt.verify(token, secret);
    req.user = {
      id: payload.sub,
      role: payload.role,
      email: payload.email,
    };
    return next();
  } catch (_err) {
    throw new ApiError(401, "Invalid/expired token");
  }
};

const requireRole = (roles) => {
  const allowed = Array.isArray(roles) ? roles : [roles];
  return (req, _res, next) => {
    if (!req.user?.role) {
      throw new ApiError(401, "Unauthorized");
    }
    if (!allowed.includes(req.user.role)) {
      throw new ApiError(403, "Forbidden: insufficient role");
    }
    return next();
  };
};

module.exports = { authMiddleware, requireRole };

