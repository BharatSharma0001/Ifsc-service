import dotenv from 'dotenv';
dotenv.config();

export const config = {
port: Number(process.env.PORT ?? 3000),
nodeEnv: process.env.NODE_ENV ?? 'development',
mongoUri: process.env.MONGO_URI ?? 'mongodb://localhost:27017/ifsc_service',
redisUrl: process.env.REDIS_URL ?? 'redis://localhost:6379',
cacheTtlSec: Number(process.env.IFSC_CACHE_TTL_SEC ?? 60), // short TTL
maxAgeDays: Number(process.env.IFSC_MAX_AGE_DAYS ?? 7),
providers: (process.env.IFSC_PROVIDERS ?? 'razorpay')
.split(',')
.map((s) => s.trim())
.filter(Boolean),
};