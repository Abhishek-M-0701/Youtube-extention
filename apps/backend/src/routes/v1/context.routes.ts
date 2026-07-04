import { Router } from 'express';
import { analyzeContext } from '../../controllers/context.controller';

const router = Router();
router.post('/analyze', analyzeContext);

export default router;
