import { useEffect, useMemo, useState } from "react";
import {
  FaBell,
  FaChartLine,
  FaCheckCircle,
  FaClock,
  FaEnvelopeOpenText,
  FaHome,
  FaPhoneAlt,
  FaShieldAlt,
  FaUserTie,
  FaUsers,
} from "react-icons/fa";
import RoleShell from "../layouts/RoleShell.jsx";
import { leadApi } from "../services/api.js";
import { getStoredUser } from "../utils/auth.js";

const fallbackAssignedLeads = [
  { name: "Priya Menon", company: "Nexa Retail", stage: "Qualified", nextStep: "Demo follow-up" },
  { name: "Rohan Mehta", company: "BrightKart", stage: "New", nextStep: "Intro call" },
  { name: "Ananya Rao", company: "CloudMint", stage: "Proposal", nextStep: "Pricing review" },
  { name: "Karthik Iyer", company: "UrbanPeak", stage: "Nurture", nextStep: "Send case study" },
];

const fallbackFollowUps = [
  { task: "Call BrightKart decision maker", due: "10:30 AM", priority: "High" },
  { task: "Send demo recap to Nexa Retail", due: "1:00 PM", priority: "Medium" },
  { task: "Update proposal status for CloudMint", due: "4:30 PM", priority: "High" },
];

const fallbackCampaignSignals = [
  { campaign: "June Product Update", opened: "Priya Menon", signal: "Clicked pricing link" },
  { campaign: "Welcome Nurture", opened: "Rohan Mehta", signal: "Opened 3 emails" },
  { campaign: "Trial Upgrade Push", opened: "Ananya Rao", signal: "Downloaded guide" },
];

function LeadDashboard() {
  const user = getStoredUser();
  const [activePage, setActivePage] = useState("Lead Overview");
  const [leadData, setLeadData] = useState({
    summary: { assigned: fallbackAssignedLeads.length, qualified: 2, followUpsToday: fallbackFollowUps.length, hotSignals: fallbackCampaignSignals.length, responseRate: 48 },
    assignedLeads: fallbackAssignedLeads,
    followUps: fallbackFollowUps,
    campaignSignals: fallbackCampaignSignals,
    notifications: [],
  });
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    let mounted = true;
    const loadLeadWorkspace = async () => {
      try {
        const response = await leadApi.getOverview();
        if (!mounted) return;
        setLeadData({
          summary: response.data.summary || {},
          assignedLeads: Array.isArray(response.data.assignedLeads) ? response.data.assignedLeads : fallbackAssignedLeads,
          followUps: Array.isArray(response.data.followUps) ? response.data.followUps : fallbackFollowUps,
          campaignSignals: Array.isArray(response.data.campaignSignals) ? response.data.campaignSignals : fallbackCampaignSignals,
          notifications: response.data.notifications || [],
        });
        setApiError("");
      } catch (error) {
        console.error(error);
        if (mounted) setApiError("Lead API is unavailable, showing fallback workspace data.");
      }
    };

    loadLeadWorkspace();
    const interval = window.setInterval(loadLeadWorkspace, 12000);
    return () => {
      mounted = false;
      window.clearInterval(interval);
    };
  }, []);

  const assignedLeads = leadData.assignedLeads || fallbackAssignedLeads;
  const followUps = leadData.followUps || fallbackFollowUps;
  const campaignSignals = leadData.campaignSignals || fallbackCampaignSignals;
  const leadSummary = leadData.summary || {};

  const navItems = useMemo(() => {
    const items = [
      { name: "Lead Overview", icon: FaHome },
      { name: "Assigned Leads", icon: FaUsers },
      { name: "Follow Ups", icon: FaClock },
      { name: "Lead Analytics", icon: FaChartLine },
      { name: "Campaign Insights", icon: FaEnvelopeOpenText },
      { name: "Notifications", icon: FaBell },
      { name: "Profile", icon: FaUserTie },
    ];

    if (user?.role === "Admin") {
      items.push({ name: "Admin Control", icon: FaShieldAlt, to: "/admin" });
      items.push({ name: "User Workspace", icon: FaUsers, to: "/dashboard" });
    }

    return items;
  }, [user?.role]);

  const renderLeadTable = () => (
    <div className="performers">
      <div className="section-header">
        <h3>Assigned Leads</h3>
        <button type="button" className="template-btn">
          Export
        </button>
      </div>
      <table>
        <thead>
          <tr>
            <th>Lead</th>
            <th>Company</th>
            <th>Stage</th>
            <th>Next Step</th>
          </tr>
        </thead>
        <tbody>
          {assignedLeads.map((lead) => (
            <tr key={lead.name}>
              <td className="campaign-name">{lead.name}</td>
              <td>{lead.company}</td>
              <td>
                <span className={`status-badge ${lead.stage === "New" ? "paused" : ""}`}>
                  {lead.stage}
                </span>
              </td>
              <td>{lead.nextStep}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderOverview = () => (
    <>
      <div className="page-hero compact-hero">
        <div>
          <span className="eyebrow">Lead Workspace</span>
          <h1>Lead Follow-Up Dashboard</h1>
          <p>
            Track assigned leads, follow-up tasks, and campaign engagement signals without admin controls.
          </p>
        </div>
        <button type="button" className="compose-btn" onClick={() => setActivePage("Follow Ups")}>
          View Tasks
        </button>
      </div>

      {apiError && <div className="info-banner error-banner">{apiError}</div>}

      <div className="stats-grid role-stats-grid">
        <div className="card">
          <h3>Assigned Leads</h3>
          <p>{leadSummary.assigned ?? assignedLeads.length}</p>
          <span>Owned by this lead role</span>
        </div>
        <div className="card green">
          <h3>Qualified</h3>
          <p>{leadSummary.qualified ?? 0}</p>
          <span>Ready for next action</span>
        </div>
        <div className="card purple">
          <h3>Follow-Ups Today</h3>
          <p>{leadSummary.followUpsToday ?? followUps.length}</p>
          <span>Time-sensitive tasks</span>
        </div>
        <div className="card orange">
          <h3>Hot Signals</h3>
          <p>{leadSummary.hotSignals ?? campaignSignals.length}</p>
          <span>Campaign engagement events</span>
        </div>
      </div>

      <div className="top-recent-wrapper">
        {renderLeadTable()}
        <div className="chart-box">
          <div className="section-header">
            <h3>Follow-Up Queue</h3>
            <FaPhoneAlt color="#2563eb" />
          </div>
          <div className="readiness-list">
            {followUps.map((item) => (
              <span key={item.task}>
                {item.due} - {item.task} ({item.priority})
              </span>
            ))}
          </div>
        </div>
      </div>
    </>
  );

  const renderFollowUps = () => (
    <>
      <div className="page-hero compact-hero">
        <div>
          <span className="eyebrow">Lead Tasks</span>
          <h1>Follow Ups</h1>
          <p>Lead users focus on outreach tasks and relationship progress.</p>
        </div>
      </div>
      <div className="workflow-board">
        {followUps.map((item) => (
          <div className="workflow-card" key={item.task}>
            <div className="workflow-card-header">
              <div>
                <strong>{item.task}</strong>
                <p>Due {item.due}</p>
              </div>
              <span className={`status-badge ${item.priority === "Medium" ? "paused" : ""}`}>
                {item.priority}
              </span>
            </div>
            <div className="workflow-line">
              <div>Review activity</div>
              <div>Contact lead</div>
              <div>Log outcome</div>
            </div>
          </div>
        ))}
      </div>
    </>
  );

  const renderInsights = () => (
    <>
      <div className="page-hero compact-hero">
        <div>
          <span className="eyebrow">Campaign Influence</span>
          <h1>Campaign Insights</h1>
          <p>Read-only campaign engagement signals that help the lead decide who to contact next.</p>
        </div>
      </div>
      <div className="settings-grid">
        {campaignSignals.map((signal) => (
          <div className="settings-card" key={`${signal.campaign}-${signal.opened}`}>
            <h3>{signal.campaign}</h3>
            <p>
              {signal.opened}: {signal.signal}
            </p>
          </div>
        ))}
      </div>
    </>
  );

  const renderSimplePage = (title, description, cards) => (
    <>
      <div className="page-hero compact-hero">
        <div>
          <span className="eyebrow">Lead Workspace</span>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
      </div>
      <div className="settings-grid">
        {cards.map(([heading, text, Icon = FaCheckCircle]) => (
          <div className="settings-card" key={heading}>
            <h3>
              <Icon /> {heading}
            </h3>
            <p>{text}</p>
          </div>
        ))}
      </div>
    </>
  );

  const pages = {
    "Lead Overview": renderOverview(),
    "Assigned Leads": (
      <>
        <div className="page-hero compact-hero">
          <div>
            <span className="eyebrow">Lead Pipeline</span>
            <h1>Assigned Leads</h1>
            <p>Only leads assigned to this account are shown here.</p>
          </div>
        </div>
        {renderLeadTable()}
      </>
    ),
    "Follow Ups": renderFollowUps(),
    "Lead Analytics": renderSimplePage("Lead Analytics", "Pipeline metrics for the lead role, separate from admin global analytics.", [
      ["Response Rate", `${leadSummary.responseRate ?? 0}% of assigned leads are qualified or active.`],
      ["Qualified Pipeline", `${leadSummary.qualified ?? 0} leads are marked qualified.`],
      ["Average Follow-Up Time", "3.2 hours from signal to outreach."],
    ]),
    "Campaign Insights": renderInsights(),
    Notifications: renderSimplePage(
      "Notifications",
      "Lead notifications are task and assignment focused.",
      (leadData.notifications?.length
        ? leadData.notifications.map((notification) => [notification.title, notification.desc])
        : [
            ["Task Alert", "CloudMint proposal needs an update."],
            ["Engagement Signal", "Nexa Retail clicked pricing."],
            ["Assignment", "One new lead is waiting for first contact."],
          ])
    ),
    Profile: renderSimplePage("Profile", "Lead user profile and contact preferences.", [
      ["Profile", user?.name || "Lead User"],
      ["Role", "Lead users cannot manage users, plans, or platform settings."],
      ["Access", "Read campaign insights, manage assigned leads, and complete follow-ups."],
    ]),
  };

  return (
    <RoleShell
      title={`Good to see you, ${user?.name || "Lead"}`}
      subtitle="Assigned leads, follow-ups, and read-only campaign signals."
      eyebrow="Workspace Role"
      user={user}
      navItems={navItems}
      activePage={activePage}
      setActivePage={setActivePage}
      planTitle="Lead Workspace"
      planText="Follow-up queues, lead ownership, and campaign influence signals"
    >
      {pages[activePage] || pages["Lead Overview"]}
    </RoleShell>
  );
}

export default LeadDashboard;
