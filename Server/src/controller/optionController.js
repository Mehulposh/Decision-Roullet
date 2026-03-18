import Option from "../model/optionModel.js";

// GET /api/options  — only this user's options
const getOptions = async (req, res) => {
  try {
    const options = await Option.find({ userId: req.user._id }).sort({ order: 1, createdAt: 1 }).lean();
    res.json({ success: true, data: options });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/options
const createOption = async (req, res) => {
  try {
    const { name, color, order } = req.body;
    if (!name || !color) {
      return res.status(400).json({ success: false, message: "name and color are required" });
    }
    const option = await Option.create({ name: name.trim(), color, order: order ?? 0, userId: req.user._id });
    res.status(201).json({ success: true, data: option });
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ success: false, message: err.message });
    }
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/options/:id
const updateOption = async (req, res) => {
  try {
    const { name } = req.body;
    const option = await Option.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { name: name.trim() },
      { new: true, runValidators: true }
    );
    if (!option) {
      return res.status(404).json({ success: false, message: "Option not found" });
    }
    res.json({ success: true, data: option });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/options/:id
const deleteOption = async (req, res) => {
  try {
    const option = await Option.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!option) {
      return res.status(404).json({ success: false, message: "Option not found" });
    }
    res.json({ success: true, data: { _id: req.params.id } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/options  — clear all for this user
const clearOptions = async (req, res) => {
  try {
    const result = await Option.deleteMany({ userId: req.user._id });
    res.json({ success: true, deleted: result.deletedCount });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export { getOptions, createOption, updateOption, deleteOption, clearOptions };