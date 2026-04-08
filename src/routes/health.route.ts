import { Router, Request, Response } from 'express';
import { supabase } from '../config/supabase.js';
import { SystemHealthStats } from '../types/index.js';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  const systemHealthStats: SystemHealthStats = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: `${Math.floor(process.uptime())}s`,
    version: '1.4.0 (Hardened)',
    database: 'connected',
  };

  try {
    const { error: dbError } = await supabase.from('advisors').select('id').limit(1);
    systemHealthStats.database = dbError ? 'unhealthy' : 'connected';
    if (dbError) systemHealthStats.status = 'degraded';
  } catch (connectionError) {
    systemHealthStats.database = 'error';
    systemHealthStats.status = 'degraded';
  }
  
  res.json(systemHealthStats);
});

export default router;
