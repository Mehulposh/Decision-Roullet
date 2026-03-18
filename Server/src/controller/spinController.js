import Spin from '../model/spinModel.js'

// POST /api/spins
const createSpin = async (req, res) => {
  try {
    const { choice, color, optionId } = req.body;
    if (!choice || !color) {
      return res.status(400).json({ success: false, message: "choice and color are required" });
    }
    const spin = await Spin.create({
      choice,
      color,
      optionId: optionId || undefined,
      userId: req.user._id,
      sessionId: req.user._id.toString(), // use userId as sessionId
    });
    res.status(201).json({ success: true, data: spin });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/spins
const getSpins = async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const spins = await Spin.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(limit).lean();
    res.json({ success: true, data: spins });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/spins
const clearSpins = async (req, res) => {
  try {
    const result = await Spin.deleteMany({ userId: req.user._id });
    res.json({ success: true, deleted: result.deletedCount });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export { createSpin, getSpins, clearSpins };