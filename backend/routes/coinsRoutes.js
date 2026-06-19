import express from 'express';
import { search, top, markets, chart, myMarketData } from '../controllers/coinsController.js';
import { protect } from '../utils/authMiddleware.js';

const router = express.Router();

router.get('/search', search);
router.get('/top', top);
router.get('/markets', markets);
router.get('/my-market-data', protect, myMarketData);
router.get('/:coinId/chart', chart);

export default router;
