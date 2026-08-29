import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthenticatedRequest, IUserPayload } from '../types';
import { User } from '../models/User';

/**
 * Middleware to authenticate requests using JWT Bearer Token
 */
export const authenticate = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    let token: string | undefined;

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }

    if (!token) {
      res.status(401).json({
        success: false,
        message: 'Authentication failed. No token provided in Authorization header.',
      });
      return;
    }

    const secret = process.env.JWT_SECRET || 'smart_todo_jwt_super_secret_key_2026_production';

    try {
      const decoded = jwt.verify(token, secret) as IUserPayload;

      // Verify that user still exists in database
      const userExists = await User.findById(decoded.id).select('_id email');
      if (!userExists) {
        res.status(401).json({
          success: false,
          message: 'The user belonging to this token no longer exists.',
        });
        return;
      }

      req.user = {
        id: userExists._id.toString(),
        email: userExists.email,
      };

      next();
    } catch (jwtError: any) {
      if (jwtError.name === 'TokenExpiredError') {
        res.status(401).json({
          success: false,
          message: 'Authentication token has expired. Please log in again.',
        });
        return;
      }

      res.status(401).json({
        success: false,
        message: 'Invalid authentication token.',
      });
      return;
    }
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Server error during authentication.',
      error: error.message,
    });
  }
};
