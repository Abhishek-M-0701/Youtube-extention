import { Router } from 'express';
import contextRoutes from './v1/context.routes';
import chatRoutes from './v1/chat.routes';

const router = Router();

router.use('/', contextRoutes);
router.use('/', chatRoutes);
router.get('/health', (req, res) => res.json({ status: 'ok' }));

export default router;
