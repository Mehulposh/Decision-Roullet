import mongoose from "mongoose";


// ── Option Model ──────────────────────────────────────────────────────────────
const optionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Option name is required"],
      trim: true,
      maxlength: [60, "Option name must be 60 chars or fewer"],
    },
    color: {
      type: String,
      required: true,
    },
    order: {
      type: Number,
      default: 0,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Options', optionSchema)