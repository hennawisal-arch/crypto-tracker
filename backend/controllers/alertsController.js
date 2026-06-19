import Alert from '../models/Alert.js';

// @desc    Get all alerts for logged-in user
// @route   GET /api/alerts
export const getAlerts = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = { user: req.user._id };
    if (status) filter.status = status;

    const alerts = await Alert.find(filter).sort({ createdAt: -1 });
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch alerts', error: error.message });
  }
};

// @desc    Create a new price alert
// @route   POST /api/alerts
export const createAlert = async (req, res) => {
  try {
    const { coinId, symbol, name, image, targetPrice, direction } = req.body;

    if (!coinId || !symbol || !name || targetPrice == null || !direction) {
      return res.status(400).json({ message: 'Missing required alert fields' });
    }
    if (!['above', 'below'].includes(direction)) {
      return res.status(400).json({ message: 'Direction must be "above" or "below"' });
    }
    if (targetPrice < 0) {
      return res.status(400).json({ message: 'Target price cannot be negative' });
    }

    const alert = await Alert.create({
      user: req.user._id,
      coinId,
      symbol,
      name,
      image,
      targetPrice,
      direction,
    });

    res.status(201).json(alert);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create alert', error: error.message });
  }
};

// @desc    Update an alert (e.g. dismiss it, or change target price while active)
// @route   PUT /api/alerts/:id
export const updateAlert = async (req, res) => {
  try {
    const alert = await Alert.findOne({ _id: req.params.id, user: req.user._id });
    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }

    const { targetPrice, direction, status } = req.body;
    if (targetPrice != null) alert.targetPrice = targetPrice;
    if (direction && ['above', 'below'].includes(direction)) alert.direction = direction;
    if (status && ['active', 'triggered', 'dismissed'].includes(status)) alert.status = status;

    await alert.save();
    res.json(alert);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update alert', error: error.message });
  }
};

// @desc    Delete an alert
// @route   DELETE /api/alerts/:id
export const deleteAlert = async (req, res) => {
  try {
    const alert = await Alert.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }
    res.json({ message: 'Alert removed', _id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete alert', error: error.message });
  }
};
