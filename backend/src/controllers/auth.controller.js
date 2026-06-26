import { db } from '../config/db.js';
import { AppError } from '../middleware/errorHandler.middleware.js';
import { hashPassword, comparePassword, generateToken } from '../utils/auth.js';

export const register = async (req, res, next) => {
  try {
    const { name, email, password, role, rollNumber } = req.body;

    // Check required fields
    if (!name || !email || !password || !role) {
      return next(new AppError('Please provide name, email, password and role.', 400));
    }

    if (!['Student', 'Mentor'].includes(role)) {
      return next(new AppError('Role must be either Student or Mentor.', 400));
    }

    if (role === 'Student' && (!rollNumber || rollNumber.trim() === '')) {
      return next(new AppError('Roll number is required for students.', 400));
    }

    // Check if user exists
    const existingUser = await db.User.findOne({ email });
    if (existingUser) {
      return next(new AppError('Email is already registered.', 400));
    }

    // Hash password & create user
    const hashedPassword = hashPassword(password);
    const user = await db.User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword,
      role,
      rollNumber: role === 'Student' ? rollNumber.trim().toUpperCase() : null
    });

    // Generate JWT
    const token = generateToken(user);

    res.status(201).json({
      success: true,
      message: 'Registration successful.',
      token,
      data: {
        id: user._id || user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        rollNumber: user.rollNumber
      }
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new AppError('Please provide email and password.', 400));
    }

    // Find user
    const user = await db.User.findOne({ email });
    if (!user) {
      return next(new AppError('Invalid email or password.', 401));
    }

    // Validate password
    const isMatch = comparePassword(password, user.password);
    if (!isMatch) {
      return next(new AppError('Invalid email or password.', 401));
    }

    // Generate JWT
    const token = generateToken(user);

    res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      data: {
        id: user._id || user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        rollNumber: user.rollNumber
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    // req.user was attached by auth middleware
    const user = req.user;

    res.status(200).json({
      success: true,
      data: {
        id: user._id || user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        rollNumber: user.rollNumber
      }
    });
  } catch (error) {
    next(error);
  }
};
