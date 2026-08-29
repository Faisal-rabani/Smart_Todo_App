import jwt, { SignOptions } from 'jsonwebtoken';

/**
 * Generate a signed JWT token containing the user id and email
 */
export const generateToken = (userId: string, email: string): string => {
  const secret = process.env.JWT_SECRET || 'smart_todo_jwt_super_secret_key_2026_production';
  const expiresIn = (process.env.JWT_EXPIRE || '30d') as SignOptions['expiresIn'];

  return jwt.sign(
    {
      id: userId,
      email,
    },
    secret,
    {
      expiresIn,
    }
  );
};
