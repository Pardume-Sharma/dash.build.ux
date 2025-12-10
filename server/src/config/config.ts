import dotenv from 'dotenv';

dotenv.config();

export const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '5000', 10),
  
  // Database
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/dashboard-builder',
  
  // CORS settings
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
  },
  
  // Rate limiting
  rateLimit: {
    windowMs: 5 * 60 * 1000, // 5 minutes
    max: 1000, // limit each IP to 1000 requests per windowMs
  },
  
  // Cookie settings
  cookie: {
    secret: process.env.COOKIE_SECRET || 'your-secret-key-change-in-production',
    options: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict' as const,
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
  },
  
  // API settings
  api: {
    prefix: '/api/v1',
  },
  
  // JWT settings
  jwt: {
    secret: process.env.JWT_SECRET || 'dev-jwt-secret-change-in-production',
    expiresIn: '24h',
  },
  
  // Password encryption
  bcryptSaltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS || '12'),
  passwordSecretKey: process.env.PASSWORD_SECRET_KEY || 'default-password-secret-key',
  
  // Clerk Authentication
  clerk: {
    publishableKey: process.env.CLERK_PUBLISHABLE_KEY || '',
    secretKey: process.env.CLERK_SECRET_KEY || '',
  },
  
  // API Token Management
  apiToken: {
    secret: process.env.API_TOKEN_SECRET || 'default-api-token-secret-32-chars',
    expiry: process.env.API_TOKEN_EXPIRY || '30d',
    allowedDomains: process.env.ALLOWED_API_DOMAINS?.split(',') || []
  },
  
  // My Work Integration
  myWorkUrl: process.env.MY_WORK_URL || ''
} as const;
