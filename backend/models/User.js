import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["Admin", "Manager", "User", "Lead", "Viewer"],
      default: "User",
    },
    isOwner: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ["Active", "Suspended"],
      default: "Active",
    },
    plan: {
      name: {
        type: String,
        enum: ["Free", "Pro", "Enterprise"],
        default: "Free",
      },
      sendLimit: {
        type: Number,
        default: 5000,
      },
      contactLimit: {
        type: Number,
        default: 1000,
      },
      billingStatus: {
        type: String,
        enum: ["Trial", "Active", "Contract", "Past Due"],
        default: "Trial",
      },
    },
    resetPasswordToken: {
      type: String,
    },
    resetPasswordExpire: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);

export default User;
