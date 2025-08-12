import dotenv from 'dotenv';
dotenv.config();

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: process.env.PORT || 4000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/rivqems',
  jwtSecret: process.env.JWT_SECRET || 'supersecretjwt',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '2h',
  paystackSecretKey: process.env.PAYSTACK_SECRET_KEY || '',
  paystackPublicKey: process.env.PAYSTACK_PUBLIC_KEY || '',
  baseUrl: process.env.BASE_URL || 'http://localhost:4000',
  corsOrigin: process.env.CORS_ORIGIN || '*'
};