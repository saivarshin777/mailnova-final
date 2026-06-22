import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FaBell,
  FaChartBar,
  FaCheckCircle,
  FaDownload,
  FaEnvelope,
  FaEye,
  FaFileImport,
  FaHome,
  FaPalette,
  FaPaperPlane,
  FaPlus,
  FaProjectDiagram,
  FaSearch,
  FaShieldAlt,
  FaTrash,
  FaUsers,
  FaCog,
} from "react-icons/fa";
import AdvancedAnalytics from "../components/AdvancedAnalytics.jsx";
import AutomationWorkflows from "../components/AutomationWorkflows.jsx";
import CampaignWizard from "../components/CampaignWizard.jsx";
import Notifications from "../components/Notifications.jsx";
import TemplateStudio from "../components/TemplateStudio.jsx";
import ToastStack from "../components/ToastStack.jsx";
import RoleShell from "../layouts/RoleShell.jsx";
import { contactApi, dashboardApi } from "../services/api.js";
import { getStoredUser } from "../utils/auth.js";

const formatNumber = (value) => new Intl.NumberFormat("en-US").format(Number(value || 0));

const emptyContact = {
  name: "",
  email: "",
  phone: "",
  city: "",
  status: "Lead",
};

function UserWorkspaceDashboard() {
  const user = getStoredUser();
  const [activePage, setActivePage] = useState("Dashboard");
  const [dashboardData, setDashboardData] = useState(null);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [analyticsRange, setAnalyticsRange] = useState("Last 30 Days");
  const [campaigns, setCampaigns] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [contactLists, setContactLists] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [toasts, setToasts] = useState([]);

  const [campaignSearch, setCampaignSearch] = useState("");
  const [showAllCampaigns, setShowAllCampaigns] = useState(false);
  const [showAllContacts, setShowAllContacts] = useState(false);
  const [showCompose, setShowCompose] = useState(false);
  const [showContactForm, setShowContactForm] = useState(false);
  const [showImportPanel, setShowImportPanel] = useState(false);
  const [newContact, setNewContact] = useState(emptyContact);
  const [importText, setImportText] = useState("Asha Rao,asha@example.com,+91 90000 00001,Bangalore,Lead");

  const [campaignName, setCampaignName] = useState("");
  const [campaignSubject, setCampaignSubject] = useState("");
  const [campaignContent, setCampaignContent] = useState("");
  const [campaignRecipients, setCampaignRecipients] = useState("");
  const [selectedCampaignListId, setSelectedCampaignListId] = useState("");
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [campaignError, setCampaignError] = useState("");

  const [settingsDraft, setSettingsDraft] = useState({
    name: user?.name || "",
    email: user?.email || "",
    senderName: "MailNova Workspace",
    replyTo: user?.email || "",
  });

  const showToast = useCallback((title, message = "", type = "info") => {
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    setToasts((current) => [...current, { id, title, message, type }].slice(-4));
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 5000);
  }, []);

  const dismissToast = (id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  };

  const loadWorkspace = useCallback(async () => {
    try {
      const [
        dashboardResponse,
        analyticsResponse,
        campaignsResponse,
        contactResponse,
        listResponse,
        templateResponse,
        notificationResponse,
      ] = await Promise.all([
        dashboardApi.getDashboard(),
        dashboardApi.getAnalytics(analyticsRange),
        dashboardApi.getCampaigns(campaignSearch),
        contactApi.getContacts(),
        contactApi.getContactLists(),
        dashboardApi.getTemplates(),
        dashboardApi.getNotifications(),
      ]);

      setDashboardData(dashboardResponse.data);
      setAnalyticsData(analyticsResponse.data);
      setCampaigns(campaignsResponse.data || []);
      setContacts(contactResponse.data.contacts || []);
      setContactLists(listResponse.data.lists || []);
      setTemplates(templateResponse.data || []);
      setNotifications(notificationResponse.data || []);
      setApiError("");
    } catch (error) {
      console.error(error);
      setApiError("Backend connection is unavailable. Start the backend to use live workspace data.");
    } finally {
      setLoading(false);
    }
  }, [analyticsRange, campaignSearch]);

  useEffect(() => {
    loadWorkspace();
    const interval = window.setInterval(loadWorkspace, 8000);
    return () => window.clearInterval(interval);
  }, [loadWorkspace]);

  const navItems = useMemo(() => {
    const items = [
      { name: "Dashboard", icon: FaHome },
      { name: "Campaigns", icon: FaEnvelope },
      { name: "Templates", icon: FaPalette },
      { name: "Contacts", icon: FaUsers },
      { name: "Automations", icon: FaProjectDiagram },
      { name: "Analytics", icon: FaChartBar },
      { name: "Notifications", icon: FaBell },
      { name: "Settings", icon: FaCog },
    ];

    if (user?.role === "Admin") {
      items.push({ name: "Admin Control", icon: FaShieldAlt, to: "/admin" });
      items.push({ name: "Lead Preview", icon: FaUsers, to: "/lead-dashboard" });
    }

    return items;
  }, [user?.role]);

  const stats = dashboardData?.stats || {};
  const metrics = dashboardData?.metrics || {};
  const userPlan = dashboardData?.userPlan || user?.plan || { name: "Free", sendLimit: 5000, contactLimit: 1000, billingStatus: "Trial" };
  const unreadCount = notifications.filter((notification) => !notification.read).length;
  const readCount = notifications.filter((notification) => notification.read).length;
  const selectedCampaignList =
    contactLists.find((list) => list._id === selectedCampaignListId || list.id === selectedCampaignListId) || null;
  const selectedTemplate = templates.find((template) => template._id === selectedTemplateId) || null;

  const visibleCampaigns = showAllCampaigns ? campaigns : campaigns.slice(0, 5);
  const visibleContacts = showAllContacts ? contacts : contacts.slice(0, 8);

  const resetCampaignForm = () => {
    setCampaignName("");
    setCampaignSubject("");
    setCampaignContent("");
    setCampaignRecipients("");
    setSelectedCampaignListId("");
    setSelectedTemplateId("");
    setCampaignError("");
  };

  const openCampaignWizard = () => {
    setActivePage("Campaigns");
    setShowCompose(true);
  };

  const openImportContacts = () => {
    setActivePage("Contacts");
    setShowImportPanel(true);
  };

  const exportCsv = (name, rows) => {
    const csv = rows.map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${name}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleCreateCampaign = async (status = "Running") => {
    if (!campaignName.trim() || !campaignSubject.trim()) {
      setCampaignError("Campaign name and subject are required.");
      return;
    }

    try {
      const response = await dashboardApi.createCampaign({
        name: campaignName,
        subject: campaignSubject,
        content: campaignContent,
        recipients: campaignRecipients,
        contactListId: selectedCampaignListId,
        templateId: selectedTemplateId,
        htmlContent: selectedTemplate?.htmlContent,
        textContent: selectedTemplate?.textContent,
        templateBackground: selectedTemplate?.background,
        templateAccentColor: selectedTemplate?.accentColor,
        status,
      });

      resetCampaignForm();
      setShowCompose(false);
      await loadWorkspace();
      showToast(
        status === "Draft" ? "Draft saved" : "Campaign submitted",
        response.data?.campaign?.sendStatus === "failed"
          ? response.data?.campaign?.sendError || "Campaign was saved but delivery failed."
          : "Live metrics will update automatically.",
        response.data?.campaign?.sendStatus === "failed" ? "warning" : "success"
      );
    } catch (error) {
      console.error(error);
      const message = error.response?.data?.error || error.response?.data?.message || "Could not save campaign.";
      setCampaignError(message);
      showToast("Campaign failed", message, "error");
    }
  };

  const handleSaveContact = async (event) => {
    event.preventDefault();
    try {
      await contactApi.createContact(newContact);
      setNewContact(emptyContact);
      setShowContactForm(false);
      await loadWorkspace();
      showToast("Contact added", "The contact is now available for campaigns.", "success");
    } catch (error) {
      console.error(error);
      showToast("Contact failed", error.response?.data?.message || "Could not save contact.", "error");
    }
  };

  const handleImportContacts = async () => {
    const rows = importText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [name, email, phone = "", city = "", status = "Lead"] = line.split(",").map((value) => value.trim());
        return { name, email, phone, city, status };
      })
      .filter((row) => row.name && row.email);

    if (!rows.length) {
      showToast("Import needs data", "Use one contact per line: name,email,phone,city,status.", "warning");
      return;
    }

    try {
      await Promise.all(rows.map((row) => contactApi.createContact(row)));
      setShowImportPanel(false);
      await loadWorkspace();
      showToast("Contacts imported", `${rows.length} contacts were added.`, "success");
    } catch (error) {
      console.error(error);
      showToast("Import failed", error.response?.data?.message || "Could not import contacts.", "error");
    }
  };

  const handleDeleteContact = async (contact) => {
    if (!contact?._id || !window.confirm(`Delete ${contact.name}?`)) return;

    try {
      await contactApi.deleteContact(contact._id);
      await loadWorkspace();
      showToast("Contact deleted", `${contact.name} was removed.`, "success");
    } catch (error) {
      console.error(error);
      showToast("Delete failed", error.response?.data?.message || "Could not delete contact.", "error");
    }
  };

  const handleMarkNotificationRead = async (id) => {
    try {
      const response = await dashboardApi.markNotificationRead(id);
      setNotifications(response.data || []);
    } catch (error) {
      console.error(error);
    }
  };

  const handleMarkAllNotificationsRead = async () => {
    try {
      const response = await dashboardApi.markAllNotificationsRead();
      setNotifications(response.data || []);
      await loadWorkspace();
    } catch (error) {
      console.error(error);
    }
  };

  const handleUseTemplate = (template) => {
    setTemplates((current) =>
      current.some((item) => item._id === template._id)
        ? current.map((item) => (item._id === template._id ? template : item))
        : [template, ...current]
    );
    setSelectedTemplateId(template._id);
    setCampaignSubject(template.subject || "");
    setCampaignContent((current) => current || "Write the campaign message that should replace {{content}}.");
    setActivePage("Campaigns");
    setShowCompose(true);
    showToast("Template selected", `${template.name} is ready in the campaign builder.`, "success");
  };

  const saveSettings = () => {
    localStorage.setItem("mailnovaUserSettings", JSON.stringify(settingsDraft));
    showToast("Settings saved", "Workspace preferences were saved locally.", "success");
  };

  const renderCampaignTable = () => (
    <div className="performers">
      <div className="section-header">
        <div>
          <h3>My Campaigns</h3>
          <p>{campaigns.length} campaigns synced from backend</p>
        </div>
        <div className="campaign-header-actions">
          <button
            type="button"
            className="template-btn"
            onClick={() =>
              exportCsv("mailnova-campaigns", [
                ["Campaign", "Subject", "Status", "Sent", "Delivered", "Read/Open", "Unread", "Clicked"],
                ...campaigns.map((campaign) => [
                  campaign.name,
                  campaign.subject,
                  campaign.status,
                  campaign.emailsSent,
                  campaign.delivered,
                  campaign.opened,
                  campaign.unread ?? Math.max((campaign.delivered || campaign.emailsSent || 0) - (campaign.opened || 0), 0),
                  campaign.clicked,
                ]),
              ])
            }
          >
            <FaDownload />
            Export
          </button>
          {campaigns.length > 5 && (
            <button type="button" className="subtle-action-btn" onClick={() => setShowAllCampaigns((current) => !current)}>
              {showAllCampaigns ? "Show Less" : "View All"}
            </button>
          )}
        </div>
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Campaign</th>
              <th>Status</th>
              <th>Sent</th>
              <th>Read/Open</th>
              <th>Unread</th>
              <th>Open Rate</th>
              <th>CTR</th>
              <th>Template</th>
            </tr>
          </thead>
          <tbody>
            {visibleCampaigns.map((campaign) => {
              const readCount = Number(campaign.opened || 0);
              const unreadMailCount = Number(
                campaign.unread ?? Math.max((campaign.delivered || campaign.emailsSent || 0) - readCount, 0)
              );
              const openRate = campaign.emailsSent ? Math.round((readCount / campaign.emailsSent) * 100) : 0;
              const ctr = campaign.emailsSent ? Math.round((campaign.clicked / campaign.emailsSent) * 100) : 0;
              return (
                <tr key={campaign.id || campaign._id || campaign.name}>
                  <td>
                    <strong className="campaign-name">{campaign.name}</strong>
                    <small>{campaign.subject}</small>
                  </td>
                  <td>
                    <span className={`status-badge ${campaign.status === "Draft" ? "paused" : ""}`}>
                      {campaign.status}
                    </span>
                  </td>
                  <td>{formatNumber(campaign.emailsSent)}</td>
                  <td className="positive-cell">{formatNumber(readCount)}</td>
                  <td>{formatNumber(unreadMailCount)}</td>
                  <td className="positive-cell">{openRate}%</td>
                  <td>{ctr}%</td>
                  <td>{campaign.templateName || "Basic"}</td>
                </tr>
              );
            })}
            {!visibleCampaigns.length && (
              <tr>
                <td colSpan="8">
                  <div className="empty-state compact-empty">
                    <FaEnvelope />
                    <strong>No campaigns yet</strong>
                    <p>Create your first campaign or save a draft to see it here.</p>
                    <button type="button" className="compose-btn" onClick={openCampaignWizard}>
                      Create Campaign
                    </button>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderDashboard = () => (
    <>
      <div className="user-hero">
        <div>
          <span className="eyebrow">User Workspace</span>
          <h1>Campaign workspace for real work</h1>
          <p>
            Launch campaigns, grow contacts, build templates with images, automate follow-ups, and watch live metrics refresh.
          </p>
        </div>
        <div className="campaign-header-actions">
          <button type="button" className="template-btn" onClick={() => setActivePage("Templates")}>
            <FaPalette />
            Open Templates
          </button>
          <button type="button" className="compose-btn" onClick={openCampaignWizard}>
            <FaPaperPlane />
            Create Campaign
          </button>
        </div>
      </div>

      {apiError && <div className="info-banner error-banner">{apiError}</div>}
      {dashboardData?.trackingConfig && !dashboardData.trackingConfig.isPublic && (
        <div className="info-banner error-banner">
          Gmail open pixels need a public backend URL. Current tracking URL: {dashboardData.trackingConfig.baseUrl}
        </div>
      )}

      <div className="quick-actions-grid role-actions-grid">
        {[
          [FaEnvelope, "Compose Campaign", "Plan audience, template, content, and send setup.", openCampaignWizard],
          [FaFileImport, "Import Contacts", "Paste CSV lines and sync contacts to the backend.", openImportContacts],
          [FaPalette, "Build Template", "Open the professional template builder with image blocks.", () => setActivePage("Templates")],
          [FaProjectDiagram, "Build Workflow", "Create welcome, nurture, and non-opener workflows.", () => setActivePage("Automations")],
        ].map(([Icon, title, text, action]) => (
          <button type="button" className="quick-action-card" key={title} onClick={action}>
            <span className="users-icon">
              <Icon />
            </span>
            <strong>{title}</strong>
            <p>{text}</p>
          </button>
        ))}
      </div>

      <div className="stats-grid role-stats-grid">
        <div className="card">
          <h3>Emails Sent</h3>
          <p>{formatNumber(stats.totalEmailsSent || stats.emailsSent)}</p>
          <span>Synced from campaigns</span>
        </div>
        <div className="card green">
          <h3>Delivered</h3>
          <p>{formatNumber(stats.delivered)}</p>
          <span>{metrics.deliveryRate || "0.0"}% delivery rate</span>
        </div>
        <div className="card purple">
          <h3>Contacts</h3>
          <p>{formatNumber(contacts.length)}</p>
          <span>{contactLists.length} folders available</span>
        </div>
        <div className="card orange">
          <h3>Read / Unread</h3>
          <p>{readCount} / {unreadCount}</p>
          <span>Notification state refreshes live</span>
        </div>
      </div>

      <div className="top-recent-wrapper">
        {renderCampaignTable()}
        <div className="chart-box">
          <div className="section-header">
            <div>
              <h3>Workspace Readiness</h3>
              <p>Live status for your setup</p>
            </div>
            <FaCheckCircle color="#14b8a6" />
          </div>
          <div className="readiness-list">
            <span>{templates.length} professional templates available</span>
            <span>{contacts.length} contacts ready for segmentation</span>
            <span>{campaigns.length} campaigns tracked in analytics</span>
            <span>{loading ? "Refreshing workspace data" : "Realtime polling active every 8 seconds"}</span>
          </div>
        </div>
      </div>
    </>
  );

  const renderCampaigns = () => (
    <>
      <div className="page-hero compact-hero">
        <div>
          <span className="eyebrow">My Campaigns</span>
          <h1>Campaigns</h1>
          <p>Search, compose, draft, send, export, and monitor campaigns scoped to your workspace.</p>
        </div>
        <div className="campaign-header-actions">
          <form
            className="inline-search"
            onSubmit={(event) => {
              event.preventDefault();
              loadWorkspace();
            }}
          >
            <FaSearch />
            <input
              value={campaignSearch}
              onChange={(event) => setCampaignSearch(event.target.value)}
              placeholder="Search campaigns..."
            />
          </form>
          <button type="button" className="compose-btn" onClick={openCampaignWizard}>
            <FaPlus />
            Compose Campaign
          </button>
        </div>
      </div>
      {showCompose && (
        <CampaignWizard
          campaignName={campaignName}
          campaignSubject={campaignSubject}
          campaignContent={campaignContent}
          campaignRecipients={campaignRecipients}
          contactLists={contactLists}
          templates={templates}
          selectedCampaignList={selectedCampaignList}
          selectedCampaignListId={selectedCampaignListId}
          selectedTemplate={selectedTemplate}
          selectedTemplateId={selectedTemplateId}
          campaignError={campaignError}
          setCampaignName={setCampaignName}
          setCampaignSubject={setCampaignSubject}
          setCampaignContent={setCampaignContent}
          setCampaignRecipients={setCampaignRecipients}
          setSelectedCampaignListId={setSelectedCampaignListId}
          setSelectedTemplateId={setSelectedTemplateId}
          onClose={() => {
            resetCampaignForm();
            setShowCompose(false);
          }}
          onDraft={() => handleCreateCampaign("Draft")}
          onSend={() => handleCreateCampaign("Running")}
          onManageFolder={() => setActivePage("Contacts")}
          onOpenTemplates={() => setActivePage("Templates")}
          showToast={showToast}
        />
      )}
      {renderCampaignTable()}
    </>
  );

  const renderTemplates = () => (
    <>
      <div className="page-hero compact-hero">
        <div>
          <span className="eyebrow">Template Studio</span>
          <h1>Professional email templates</h1>
          <p>
            Use saved templates, build from polished presets, upload logos, and add image blocks to every campaign layout.
          </p>
        </div>
        <button type="button" className="compose-btn" onClick={() => setActivePage("Campaigns")}>
          Use in Campaign
        </button>
      </div>
      <div className="template-studio-shell user-template-shell">
        <TemplateStudio onUseTemplate={handleUseTemplate} />
      </div>
    </>
  );

  const renderContacts = () => (
    <>
      <div className="page-hero compact-hero">
        <div>
          <span className="eyebrow">Audience</span>
          <h1>Contacts</h1>
          <p>Add, import, export, and review contacts that belong to your workspace.</p>
        </div>
        <div className="campaign-header-actions">
          <button type="button" className="template-btn" onClick={() => setShowImportPanel((current) => !current)}>
            <FaFileImport />
            Import
          </button>
          <button type="button" className="compose-btn" onClick={() => setShowContactForm((current) => !current)}>
            <FaPlus />
            Add Contact
          </button>
        </div>
      </div>

      {(showContactForm || showImportPanel) && (
        <div className="settings-grid">
          {showContactForm && (
            <form className="settings-card user-form-card" onSubmit={handleSaveContact}>
              <h3>Add Contact</h3>
              <div className="user-form-grid">
                {["name", "email", "phone", "city"].map((field) => (
                  <label key={field}>
                    {field}
                    <input
                      type={field === "email" ? "email" : "text"}
                      value={newContact[field]}
                      onChange={(event) => setNewContact((current) => ({ ...current, [field]: event.target.value }))}
                      required={field === "name" || field === "email"}
                    />
                  </label>
                ))}
                <label>
                  status
                  <select
                    value={newContact.status}
                    onChange={(event) => setNewContact((current) => ({ ...current, status: event.target.value }))}
                  >
                    {["Lead", "Prospect", "Customer", "Inactive"].map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                </label>
              </div>
              <button type="submit" className="compose-btn">
                Save Contact
              </button>
            </form>
          )}

          {showImportPanel && (
            <div className="settings-card user-form-card">
              <h3>Import Contacts</h3>
              <p>One contact per line: name,email,phone,city,status</p>
              <textarea rows="7" value={importText} onChange={(event) => setImportText(event.target.value)} />
              <button type="button" className="compose-btn" onClick={handleImportContacts}>
                Import Contacts
              </button>
            </div>
          )}
        </div>
      )}

      <div className="contact-stats-grid">
        <div className="chart-box">
          <h4>Total Contacts</h4>
          <h2>{formatNumber(contacts.length)}</h2>
        </div>
        <div className="chart-box">
          <h4>Customers</h4>
          <h2>{formatNumber(contacts.filter((contact) => contact.status === "Customer").length)}</h2>
        </div>
        <div className="chart-box">
          <h4>Leads</h4>
          <h2>{formatNumber(contacts.filter((contact) => contact.status === "Lead").length)}</h2>
        </div>
        <div className="chart-box">
          <h4>Folders</h4>
          <h2>{formatNumber(contactLists.length)}</h2>
        </div>
      </div>

      <div className="performers">
        <div className="section-header">
          <h3>Contact Directory</h3>
          <div className="campaign-header-actions">
            <button
              type="button"
              className="template-btn"
              onClick={() =>
                exportCsv("mailnova-contacts", [
                  ["Name", "Email", "Phone", "City", "Status"],
                  ...contacts.map((contact) => [contact.name, contact.email, contact.phone, contact.city, contact.status]),
                ])
              }
            >
              <FaDownload />
              Export
            </button>
            {contacts.length > 8 && (
              <button type="button" className="subtle-action-btn" onClick={() => setShowAllContacts((current) => !current)}>
                {showAllContacts ? "Show Less" : "View All"}
              </button>
            )}
          </div>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>City</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleContacts.map((contact) => (
                <tr key={contact._id || contact.email}>
                  <td className="campaign-name">{contact.name}</td>
                  <td>{contact.email}</td>
                  <td>{contact.phone || "Not added"}</td>
                  <td>{contact.city || "Unknown"}</td>
                  <td>
                    <span className={contact.status === "Inactive" ? "status-badge paused" : "status-badge"}>
                      {contact.status}
                    </span>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button type="button" title="View" onClick={() => showToast(contact.name, contact.email, "info")}>
                        <FaEye />
                      </button>
                      <button type="button" title="Delete" onClick={() => handleDeleteContact(contact)}>
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!visibleContacts.length && (
                <tr>
                  <td colSpan="6">
                    <div className="empty-state compact-empty">
                      <FaUsers />
                      <strong>No contacts yet</strong>
                      <p>Add or import contacts to prepare your audience.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );

  const renderAnalytics = () => (
    <AdvancedAnalytics analytics={analyticsData} loading={loading} darkMode={false} onRangeChange={setAnalyticsRange} />
  );

  const renderNotifications = () => (
    <>
      <div className="page-hero compact-hero">
        <div>
          <span className="eyebrow">Notifications</span>
          <h1>Workspace notifications</h1>
          <p>Open alerts, mark them read, and review campaign or system updates.</p>
        </div>
        <button type="button" className="template-btn" onClick={handleMarkAllNotificationsRead}>
          Mark All Read
        </button>
      </div>
      <div className="chart-box">
        <Notifications
          notifications={notifications}
          onMarkRead={handleMarkNotificationRead}
          onMarkAllRead={handleMarkAllNotificationsRead}
        />
      </div>
    </>
  );

  const renderSettings = () => (
    <>
      <div className="page-hero compact-hero">
        <div>
          <span className="eyebrow">Workspace Settings</span>
          <h1>Profile and sending preferences</h1>
          <p>Keep sender identity, reply address, and workspace details ready for campaigns.</p>
        </div>
        <button type="button" className="compose-btn" onClick={saveSettings}>
          Save Settings
        </button>
      </div>
      <div className="settings-grid">
        <div className="settings-card user-form-card">
          <h3>Profile</h3>
          <div className="user-form-grid">
            {[
              ["name", "Full name"],
              ["email", "Email"],
              ["senderName", "Sender name"],
              ["replyTo", "Reply-to email"],
            ].map(([field, label]) => (
              <label key={field}>
                {label}
                <input
                  type={field === "email" || field === "replyTo" ? "email" : "text"}
                  value={settingsDraft[field]}
                  onChange={(event) => setSettingsDraft((current) => ({ ...current, [field]: event.target.value }))}
                />
              </label>
            ))}
          </div>
        </div>
        <div className="settings-card">
          <h3>Plan Usage</h3>
          <div className="readiness-list">
            <span>Current plan: {userPlan.name} ({userPlan.billingStatus})</span>
            <span>Email limit: {formatNumber(userPlan.sendLimit)} sends/month</span>
            <span>Contact limit: {formatNumber(userPlan.contactLimit)} contacts</span>
            <span>{formatNumber(stats.totalCampaigns || campaigns.length)} campaigns in this workspace</span>
            <span>{formatNumber(contacts.length)} contacts available</span>
            <span>{formatNumber(templates.length)} templates ready</span>
            <span>{formatNumber(stats.totalEmailsSent || 0)} emails sent</span>
          </div>
        </div>
      </div>
    </>
  );

  const pageContent = {
    Dashboard: renderDashboard,
    Campaigns: renderCampaigns,
    Templates: renderTemplates,
    Contacts: renderContacts,
    Automations: () => (
      <AutomationWorkflows contactLists={contactLists} setActivePage={setActivePage} showToast={showToast} />
    ),
    Analytics: renderAnalytics,
    Notifications: renderNotifications,
    Settings: renderSettings,
  };

  const renderActivePage = pageContent[activePage] || pageContent.Dashboard;

  return (
    <RoleShell
      title={`Good to see you, ${user?.name || "User"}`}
      subtitle="Campaigns, contacts, templates, automations, analytics, and reports."
      eyebrow="Live Workspace"
      user={user}
      navItems={navItems}
      activePage={activePage}
      setActivePage={setActivePage}
    >
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
      {renderActivePage()}
    </RoleShell>
  );
}

export default UserWorkspaceDashboard;
