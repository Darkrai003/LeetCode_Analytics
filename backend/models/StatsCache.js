import mongoose from "mongoose";

const statsCacheSchema = new mongoose.Schema(
  {
    leetcodeUsername: { type: String, required: true, unique: true, index: true },
    profile: { type: mongoose.Schema.Types.Mixed, default: {} },
    solvedByDifficulty: { type: mongoose.Schema.Types.Mixed, default: {} },
    submissionCalendar: { type: mongoose.Schema.Types.Mixed, default: {} },
    tagStats: { type: mongoose.Schema.Types.Mixed, default: [] },
    contestHistory: { type: mongoose.Schema.Types.Mixed, default: [] },
    recentSubmissions: { type: mongoose.Schema.Types.Mixed, default: [] },
    fetchedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model("StatsCache", statsCacheSchema);
