import express from 'express';
import {
  getAlerts,
  createAlert,
  updateAlert,
  deleteAlert,
} from '../controllers/alertsController.js';
import { protect } from '../utils/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/').get(getAlerts).post(createAlert);
router.route('/:id').put(updateAlert).delete(deleteAlert);

export default router;
