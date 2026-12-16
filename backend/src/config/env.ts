import 'dotenv/config';

export const ENV = {
  port: Number(process.env.PORT || 4000),
  corsOrigins: [
    process.env.CORS_ORIGIN || 'http://localhost:3000',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
  ],
};
