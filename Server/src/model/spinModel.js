import mongoose from "mongoose";

// ── Spin Model ────────────────────────────────────────────────────────────────
const spinSchema = new mongoose.Schema(
  {
    choice: {
      type: String,
      required: true,
      trim: true,
    },
    color: {
      type: String,
      required: true,
    },
    optionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Option",
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    sessionId: {
      type: String,
      default: "default",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Spin", spinSchema)