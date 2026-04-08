import { Router } from 'express';
import { BriefingController } from '../controllers/briefing.controller.js';

const router = Router();

router.get('/', BriefingController.triggerTestBriefing);

export default router;
