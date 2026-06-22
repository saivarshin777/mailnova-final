import mongoose from "mongoose";

const campaignRecipientSchema = new mongoose.Schema(
  {
    campaign: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Campaign",
      required: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    token: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    status: {
      type: String,
      enum: ["pending", "sent", "failed", "bounced", "unsubscribed"],
      default: "pending",
    },
    providerMessageId: {
      type: String,
      default: "",
    },
    error: {
      type: String,
      default: "",
    },
    sentAt: {
      type: Date,
      default: null,
    },
    deliveredAt: {
      type: Date,
      default: null,
    },
    openedAt: {
      type: Date,
      default: null,
    },
    clickedAt: {
      type: Date,
      default: null,
    },
    bouncedAt: {
      type: Date,
      default: null,
    },
    opens: {
      type: Number,
      default: 0,
      min: 0,
    },
    clicks: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastEventAt: {
      type: Date,
      default: null,
    },
    lastUserAgent: {
      type: String,
      default: "",
    },
    lastIp: {
      type: String,
      default: "",
    },
    lastClickedUrl: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

campaignRecipientSchema.index({ campaign: 1, email: 1 }, { unique: true });
campaignRecipientSchema.index({ campaign: 1, status: 1 });
campaignRecipientSchema.index({ campaign: 1, openedAt: 1 });
campaignRecipientSchema.index({ campaign: 1, clickedAt: 1 });

const CampaignRecipient = mongoose.model("CampaignRecipient", campaignRecipientSchema);

export default CampaignRecipient;
