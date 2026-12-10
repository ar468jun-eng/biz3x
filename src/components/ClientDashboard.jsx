import React from "react";
import { ArrowUpRight, LogOut, ShieldCheck, UserRound, BriefcaseBusiness, ClipboardList, FileText, CreditCard, Headphones, Users, BarChart3, Settings, Globe, LifeBuoy, Bell } from "lucide-react";
import "./dashboard.css";

const roleLabels = {
  owner: "Owner / Super Admin",
  admin: "Administrator",
  sales: "Sales Team",
  client: "Client"
};

const workspaces = {
  owner: [
    ["Business overview", "Monitor business activity and key performance.", BarChart3],
    ["Enquiries & clients", "Review incoming enquiries and manage client records.", Users],
    ["Proposals & agreements", "Prepare proposals and manage accepted agreements.", FileText],
    ["Invoices & payments", "Review invoices and payment verification.", CreditCard],
    ["Service delivery", "Manage active services, assignments and completion.", BriefcaseBusiness],
    ["Support & feedback", "Oversee support tickets and client feedback.", LifeBuoy],
    ["Team & access", "Manage staff accounts, roles and permissions.", ShieldCheck],
    ["Website & insights", "Manage website content, SEO and published insights.", Globe],
    ["Analytics & audit", "Review business reports and administrative activity.", ClipboardList],
    ["System settings", "Manage workspace configuration and notifications.", Settings]
  ],
  admin: [
    ["Business overview", "Monitor day-to-day business activity.", BarChart3],
    ["Enquiries & clients", "Review enquiries and manage client records.", Users],
    ["Proposals & agreements", "Prepare proposals and manage agreements.", FileText],
    ["Invoices & payments", "Manage invoices and payment records.", CreditCard],
    ["Service delivery", "Coordinate active services and assignments.", BriefcaseBusiness],
    ["Support & feedback", "Manage support tickets and client feedback.", LifeBuoy],
    ["Sales team", "Manage authorized Sales Team accounts.", ShieldCheck],
    ["Website & insights", "Manage website content and SEO.", Globe]
  ],
  sales: [
    ["Enquiries & clients", "Follow up on enquiries and client conversations.", Users],
    ["Proposals", "Prepare and track client proposals.", FileText],
    ["Service coordination", "Coordinate agreed work and delivery updates.", BriefcaseBusiness],
    ["Support tickets", "Respond to client support requests.", LifeBuoy],
    ["Website & insights", "Prepare and publish approved website content.", Globe],
    ["Notifications", "Review assigned follow-ups and updates.", Bell]
  ],
  client: [
    ["My enquiries", "View the enquiries you've submitted.", ClipboardList],
    ["My proposals", "Review proposals and respond to offers.", FileText],
    ["Agreements", "Access your accepted service agreements.", ShieldCheck],
    ["Invoices & payments", "Review invoices and submit payment details.", CreditCard],
    ["My services", "View active services, progress and documents.", BriefcaseBusiness],
    ["Support", "Create and follow support requests.", Headphones],
    ["My profile", "Manage your personal and business details.", UserRound]
  ]
};

export default function ClientDashboard({ profile, user, onSignOut }) {
  const role = workspaces[profile.role] ? profile.role : "client";
  const name = profile.full_name || user?.user_metadata?.full_name || user?.email?.split("@")[0] || "there";
  const sections = workspaces[role];

  return (
    <main className="biz-workspace">
      <header className="biz-workspace-header">
        <a className="biz-workspace-brand" href="/"><span>Biz</span><b>3X</b><small>BUSINESS GROWTH. SIMPLIFIED.</small></a>
        <div className="biz-workspace-actions">
          <a href="/" className="biz-workspace-site-link">Visit website <ArrowUpRight size={15}/></a>
          <button type="button" onClick={onSignOut}><LogOut size={16}/> Sign out</button>
        </div>
      </header>

      <section className="biz-workspace-content">
        <div className="biz-workspace-welcome">
          <div>
            <p className="biz-workspace-eyebrow">YOUR BIZ3X WORKSPACE</p>
            <h1>Welcome, {name}.</h1>
            <p>Here's your account workspace and the tools assigned to your role.</p>
          </div>
          <div className="biz-role-pill"><ShieldCheck size={16}/>{roleLabels[role]}</div>
        </div>

        <section className="biz-account-card">
          <div className="biz-account-avatar">{name.slice(0,1).toUpperCase()}</div>
          <div className="biz-account-details">
            <strong>{name}</strong>
            <span>{user?.email}</span>
            {profile.business_name && <span>{profile.business_name}</span>}
          </div>
          <div className={profile.account_status === "active" ? "biz-account-status active" : "biz-account-status"}>
            {profile.account_status === "active" ? "Account active" : "Access restricted"}
          </div>
        </section>

        {profile.account_status !== "active" ? (
          <div className="biz-workspace-notice"><strong>Your account is not active.</strong><p>Please contact Biz3X support for assistance. Workspace tools are unavailable until access is restored.</p><a href="mailto:biz3xofficial@gmail.com">Contact support</a></div>
        ) : (
          <>
            <div className="biz-section-heading"><div><h2>Your workspace</h2><p>Tools and areas assigned to your account.</p></div><span>{sections.length} sections</span></div>
            <div className="biz-workspace-grid">
              {sections.map(([title, description, Icon]) => (
                <article className="biz-workspace-tile" key={title}>
                  <div className="biz-tile-icon"><Icon size={20}/></div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <span className="biz-tile-status">Workspace module rollout in progress</span>
                </article>
              ))}
            </div>
            <p className="biz-workspace-footnote">Your sign-in is active. Individual workspace modules will become available as they are implemented. Your role and access are determined by your Biz3X account profile.</p>
          </>
        )}
      </section>
      <footer className="biz-workspace-footer">© {new Date().getFullYear()} Biz3X · Secure account workspace · <a href="mailto:biz3xofficial@gmail.com">Support</a></footer>
    </main>
  );
}
