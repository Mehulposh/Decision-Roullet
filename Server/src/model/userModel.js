import mongoose from "mongoose";
import bcrypt   from "bcryptjs";

// ── User Model ────────────────────────────────────────────────────────────────
const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, "Username is required"],
      trim: true,
      unique: true,
      minlength: [3,  "Username must be at least 3 characters"],
      maxlength: [30, "Username must be 30 characters or fewer"],
      match: [/^[a-zA-Z0-9_]+$/, "Username may only contain letters, numbers, and underscores"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      unique: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false,
    },
  },
  { timestamps: true }
);
 
// Hash password before save
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});
 
// Compare plain password against hash
userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};
 
// Safe public projection
userSchema.methods.toPublic = function () {
  return { _id: this._id, username: this.username, email: this.email, createdAt: this.createdAt };
};


export default mongoose.model("User", userSchema)