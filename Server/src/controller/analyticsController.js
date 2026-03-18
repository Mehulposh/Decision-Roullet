import Spin from '../model/spinModel.js'

// GET /api/analytics
const getAnalytics = async (req, res) => {
  try {
    const analytics = await Spin.getAnalytics(req.user._id);
    res.json({ success: true, data: analytics });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export default getAnalytics 