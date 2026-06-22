import ActivityLog from "../models/ActivityLog.js";
import Campaign from "../models/Campaign.js";
import Contact from "../models/Contact.js";
import ContactList from "../models/ContactList.js";
import Notification from "../models/Notification.js";
import Template from "../models/Template.js";
import User from "../models/User.js";
import { recordActivity } from "./activityController.js";

const roles = ["Admin", "Manager", "User", "Lead", "Viewer"];
const statuses = ["Active", "Suspended"];
const ownerEmail = (process.env.OWNER_EMAIL || process.env.SEED_ADMIN_EMAIL || "admin@mailnova.io")
  .toLowerCase()
  .trim();

const planDefinitions = {
  Free: { sendLimit: 5000, contactLimit: 1000, billingStatus: "Trial" },
  Pro: { sendLimit: 100000, contactLimit: 25000, billingStatus: "Active" },
  Enterprise: { sendLimit: 1000000, contactLimit: 250000, billingStatus: "Contract" },
};

const countBy = (field) =>
  User.aggregate([
    { $group: { _id: `$${field}`, count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);

const isOwnerAccount = (user) => Boolean(user?.isOwner || user?.email?.toLowerCase?.() === ownerEmail);

const publicUser = (user) => ({
  id: user._id,
  _id: user._id,
  name: isOwnerAccount(user) ? "Varshini P" : user.name,
  email: user.email,
  role: isOwnerAccount(user) ? "Admin" : user.role,
  status: isOwnerAccount(user) ? "Active" : user.status,
  plan: user.plan,
  isOwner: isOwnerAccount(user),
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

export const getAdminOverview = async (_req, res, next) => {
  try {
    const [
      totalUsers,
      roleBreakdown,
      statusBreakdown,
      campaigns,
      failedCampaigns,
      runningCampaigns,
      contacts,
      lists,
      templates,
      unreadNotifications,
      logs,
      planBreakdown,
    ] = await Promise.all([
      User.countDocuments(),
      countBy("role"),
      countBy("status"),
      Campaign.countDocuments(),
      Campaign.countDocuments({ $or: [{ status: "Failed" }, { sendStatus: "failed" }] }),
      Campaign.countDocuments({ status: { $in: ["Active", "Running"] } }),
      Contact.countDocuments(),
      ContactList.countDocuments(),
      Template.countDocuments(),
      Notification.countDocuments({ read: false }),
      ActivityLog.find().sort({ createdAt: -1 }).limit(8).populate("actor", "name email role").lean(),
      User.aggregate([{ $group: { _id: "$plan.name", count: { $sum: 1 } } }]),
    ]);
    const planCounts = new Map(planBreakdown.map((item) => [item._id || "Free", item.count]));
    const plans = Object.entries(planDefinitions).map(([name, definition]) => ({
      name,
      users: planCounts.get(name) || 0,
      sendLimit: `${definition.sendLimit.toLocaleString()} emails/month`,
      contactLimit: `${definition.contactLimit.toLocaleString()} contacts`,
      billingStatus: definition.billingStatus,
    }));

    res.json({
      users: { total: totalUsers, roles: roleBreakdown, statuses: statusBreakdown },
      plans,
      monitoring: {
        campaigns,
        failedCampaigns,
        runningCampaigns,
        contacts,
        lists,
        templates,
        unreadNotifications,
        apiStatus: "Operational",
        smtpStatus: process.env.SMTP_HOST || process.env.EMAIL_HOST ? "Configured" : "Mock email mode",
        queueStatus: process.env.EMAIL_QUEUE_PROVIDER || "inline",
      },
      logs,
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminUsers = async (_req, res, next) => {
  try {
    const users = await User.find()
      .select("-password -resetPasswordToken -resetPasswordExpire")
      .sort({ isOwner: -1, createdAt: -1 })
      .lean();
    res.json({
      users: users
        .map(publicUser)
        .sort((a, b) => Number(b.isOwner) - Number(a.isOwner) || new Date(b.createdAt) - new Date(a.createdAt)),
    });
  } catch (error) {
    next(error);
  }
};

export const updateAdminUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!roles.includes(role)) {
      return res.status(400).json({ success: false, message: "Invalid role" });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (String(user._id) === String(req.user?._id) && role !== "Admin") {
      return res.status(400).json({ success: false, message: "You cannot demote your own admin account" });
    }

    const actorIsOwner = isOwnerAccount(req.user);
    const targetIsOwner = isOwnerAccount(user);

    if (targetIsOwner) {
      return res.status(403).json({
        success: false,
        message: "Varshini P is the protected owner admin and cannot be demoted or reassigned.",
      });
    }

    if ((role === "Admin" || user.role === "Admin") && !actorIsOwner) {
      return res.status(403).json({
        success: false,
        message: "Only Varshini P can grant or retrieve admin rights.",
      });
    }

    const previousRole = user.role;
    user.role = role;
    await user.save();

    await recordActivity({
      action: "admin.user_role_updated",
      entityType: "User",
      entityId: user._id,
      actor: req.user?._id,
      message: `${user.email} role changed from ${previousRole} to ${role}`,
      metadata: { previousRole, role },
    });

    res.json({ success: true, user: publicUser(user.toObject()) });
  } catch (error) {
    next(error);
  }
};

export const updateAdminUserStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!statuses.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (String(user._id) === String(req.user?._id) && status === "Suspended") {
      return res.status(400).json({ success: false, message: "You cannot suspend your own admin account" });
    }

    const actorIsOwner = isOwnerAccount(req.user);
    const targetIsOwner = isOwnerAccount(user);

    if (targetIsOwner) {
      return res.status(403).json({
        success: false,
        message: "Varshini P is the protected owner admin and cannot be suspended.",
      });
    }

    if (user.role === "Admin" && !actorIsOwner) {
      return res.status(403).json({
        success: false,
        message: "Only Varshini P can suspend or reactivate admin accounts.",
      });
    }

    const previousStatus = user.status;
    user.status = status;
    await user.save();

    await recordActivity({
      action: "admin.user_status_updated",
      entityType: "User",
      entityId: user._id,
      actor: req.user?._id,
      message: `${user.email} status changed from ${previousStatus} to ${status}`,
      metadata: { previousStatus, status },
    });

    res.json({ success: true, user: publicUser(user.toObject()) });
  } catch (error) {
    next(error);
  }
};

export const updateAdminUserPlan = async (req, res, next) => {
  try {
    const { plan } = req.body;
    if (!planDefinitions[plan]) {
      return res.status(400).json({ success: false, message: "Invalid plan" });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (isOwnerAccount(user)) {
      return res.status(403).json({
        success: false,
        message: "Varshini P is the protected owner admin and cannot be modified by plan controls.",
      });
    }

    const previousPlan = user.plan?.name || "Free";
    user.plan = { name: plan, ...planDefinitions[plan] };
    await user.save();

    await recordActivity({
      action: "admin.user_plan_updated",
      entityType: "User",
      entityId: user._id,
      actor: req.user?._id,
      message: `${user.email} plan changed from ${previousPlan} to ${plan}`,
      metadata: { previousPlan, plan },
    });

    res.json({
      success: true,
      user: publicUser(user.toObject()),
    });
  } catch (error) {
    next(error);
  }
};

export const getSystemLogs = async (_req, res, next) => {
  try {
    const logs = await ActivityLog.find().sort({ createdAt: -1 }).limit(100).populate("actor", "name email role").lean();
    res.json({ logs });
  } catch (error) {
    next(error);
  }
};
