import Holding from '../models/Holding.js';

// @desc    Get all holdings for logged-in user
// @route   GET /api/holdings
export const getHoldings = async (req, res) => {
  try {
    const holdings = await Holding.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(holdings);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch holdings', error: error.message });
  }
};

// @desc    Add a new holding (or merge into existing one for same coin)
// @route   POST /api/holdings
export const addHolding = async (req, res) => {
  try {
    const { coinId, symbol, name, image, quantity, avgBuyPrice } = req.body;

    if (!coinId || !symbol || !name || quantity == null || avgBuyPrice == null) {
      return res.status(400).json({ message: 'Missing required holding fields' });
    }
    if (quantity <= 0 || avgBuyPrice < 0) {
      return res.status(400).json({ message: 'Quantity must be positive and price cannot be negative' });
    }

    const existing = await Holding.findOne({ user: req.user._id, coinId });

    if (existing) {
      // Weighted-average the buy price when adding more of a coin already held
      const totalCost = existing.quantity * existing.avgBuyPrice + quantity * avgBuyPrice;
      const totalQty = existing.quantity + quantity;
      existing.avgBuyPrice = totalCost / totalQty;
      existing.quantity = totalQty;
      await existing.save();
      return res.status(200).json(existing);
    }

    const holding = await Holding.create({
      user: req.user._id,
      coinId,
      symbol,
      name,
      image,
      quantity,
      avgBuyPrice,
    });

    res.status(201).json(holding);
  } catch (error) {
    res.status(500).json({ message: 'Failed to add holding', error: error.message });
  }
};

// @desc    Update a holding (edit quantity / avg buy price)
// @route   PUT /api/holdings/:id
export const updateHolding = async (req, res) => {
  try {
    const holding = await Holding.findOne({ _id: req.params.id, user: req.user._id });
    if (!holding) {
      return res.status(404).json({ message: 'Holding not found' });
    }

    const { quantity, avgBuyPrice } = req.body;
    if (quantity != null) {
      if (quantity <= 0) {
        return res.status(400).json({ message: 'Quantity must be positive' });
      }
      holding.quantity = quantity;
    }
    if (avgBuyPrice != null) {
      if (avgBuyPrice < 0) {
        return res.status(400).json({ message: 'Price cannot be negative' });
      }
      holding.avgBuyPrice = avgBuyPrice;
    }

    await holding.save();
    res.json(holding);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update holding', error: error.message });
  }
};

// @desc    Delete a holding
// @route   DELETE /api/holdings/:id
export const deleteHolding = async (req, res) => {
  try {
    const holding = await Holding.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!holding) {
      return res.status(404).json({ message: 'Holding not found' });
    }
    res.json({ message: 'Holding removed', _id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete holding', error: error.message });
  }
};
