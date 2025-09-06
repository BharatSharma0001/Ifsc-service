import { config } from '../config.js';
import Redis from 'ioredis';
import { log } from '../utils/logger.js';

export const redis = new Redis(config.redisUrl);

redis.on('connect', () => log.info('Redis connected'));
redis.on('error', (e) => log.error('Redis error', e));

