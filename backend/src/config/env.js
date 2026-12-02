export const env = {
  mongoUri: process.env.MONGODB_URI,
  port: Number(process.env.PORT ?? 5000),
  frontendOrigin: process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173',
  jwtKey: process.env.JWT_SIGNING_KEY,
  issuer: process.env.JWT_ISSUER ?? 'taskmatrix',
  audience: process.env.JWT_AUDIENCE ?? 'taskmatrix-web'
};

if (!env.mongoUri || !env.jwtKey || Buffer.byteLength(env.jwtKey) < 32) {
  throw new Error('Set MONGODB_URI and a strong JWT_SIGNING_KEY in backend/.env.');
}
