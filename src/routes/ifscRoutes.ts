import { Router } from 'express';
import { getIfscDetails } from '../services/ifscService';

import { z } from 'zod';

const router = Router();

const paramsSchema = z.object({ code: z.string().min(4).max(20) });

/**
* GET /api/ifsc/:code
* Query: bypassCache=true (optional)
*/
router.get('/:code', async (req, res, next) => {
try {
const { code } = paramsSchema.parse(req.params);
const bypassCache = String(req.query.bypassCache ?? '').toLowerCase() === 'true';
const result = await getIfscDetails(code, { bypassCache });

res.json({
ok: true,
source: result.source, // 'cache' | 'database' | provider id
data: result.data,
freshnessDays: undefined,
});
} catch (err) {
next(err);
}
});

export default router;