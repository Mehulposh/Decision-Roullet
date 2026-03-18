import spin from '../model/spinModel.js'

// ── Analytics aggregation ─────────────────────────────────────────────────────
const getAnalytics = spin.statics.getAnalytics = async function (userId) {
  const pipeline = [
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: "$choice",
        count: { $sum: 1 },
        color: { $first: "$color" },
        lastSpun: { $max: "$createdAt" },
      },
    },
    { $sort: { count: -1 } },
  ];
 
  const [aggregated, totalSpins, recentSpins] = await Promise.all([
    this.aggregate(pipeline),
    this.countDocuments({ userId }),
    this.find({ userId }).sort({ createdAt: -1 }).limit(10).lean(),
  ]);
 
  const topChoice = aggregated[0] || null;
 
  return {
    totalSpins,
    uniqueChoices: aggregated.length,
    topChoice: topChoice ? topChoice._id : null,
    topChoiceCount: topChoice ? topChoice.count : 0,
    distribution: aggregated.map((d) => ({
      choice: d._id,
      count: d.count,
      color: d.color,
      percentage: totalSpins > 0 ? Math.round((d.count / totalSpins) * 100) : 0,
      lastSpun: d.lastSpun,
    })),
    recentSpins: recentSpins.map((s) => ({
      _id: s._id,
      choice: s.choice,
      color: s.color,
      createdAt: s.createdAt,
    })),
  };
};


export default getAnalytics