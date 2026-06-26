import { db } from '../config/db.js';
import { AppError } from './errorHandler.middleware.js';
import { verifyToken } from '../utils/auth.js';

export const protect = async (req, res, next) => {
  try {
    let token;

    // Check for authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return next(new AppError('Not authorized, no token provided.', 401));
    }

    // Verify token
    const decoded = verifyToken(token);
    if (!decoded) {
      return next(new AppError('Not authorized, token signature invalid or expired.', 401));
    }

    // Fetch user
    const user = await db.User.findById(decoded.id);
    if (!user) {
      return next(new AppError('The user belonging to this token no longer exists.', 401));
    }

    // Attach user to request object
    req.user = user;
    next();
  } catch (error) {
    next(new AppError('Not authorized, authentication failed.', 401));
  }
};

// Role authorization guard
export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new AppError(
          `User role '${req.user ? req.user.role : 'Guest'}' is not authorized to access this resource.`,
          403
        )
      );
    }
    next();
  };
};
