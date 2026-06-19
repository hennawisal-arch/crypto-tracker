import express from 'express';
import {
  getHoldings,
  addHolding,
  updateHolding,
  deleteHolding,
} from '../controllers/holdingsController.js';
import { protect } from '../utils/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/').get(getHoldings).post(addHolding);
router.route('/:id').put(updateHolding).delete(deleteHolding);

export default router;
