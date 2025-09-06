import express from 'express';
import mongoose from 'mongoose';
import morgan from 'morgan';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { config } from './config.js';
import { log } from './utils/logger.js';
import ifscRoutes from './routes/ifscRoutes.js';

async function main() {
await mongoose.connect(config.mongoUri);
log.info('Mongo connected');

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Basic rate limit to protect external API
app.use(
'/api/ifsc',
rateLimit({ windowMs: 60_000, max: 120, standardHeaders: true, legacyHeaders: false })
);

app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/ifsc', ifscRoutes);

// Error handler
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
const status = err.status ?? 500;
res.status(status).json({ ok: false, error: err.message ?? 'Internal Server Error' });
});

app.listen(config.port, () => log.info(`Server listening on http://localhost:${config.port}`));
}

main().catch((e) => {
log.error('Fatal error on startup', e);
process.exit(1);
});