import 'dotenv/config';

if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable must be set in production');
}

export const ENV = {
  port: Number(process.env.PORT || 4000),
  jwtSecret: process.env.JWT_SECRET || 'cricarena-dev-secret-change-in-prod',
  corsOrigins: [
    process.env.CORS_ORIGIN || 'http://localhost:3000',
    process.env.URL || 'https://sixerup.netlify.app',
    ...(process.env.DEPLOY_PRIME_URL ? [process.env.DEPLOY_PRIME_URL] : []),
    'http://localhost:3000',
    'http://127.0.0.1:3000',
  ],
};
