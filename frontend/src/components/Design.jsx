import { tokenKey } from '../services/api.js';
import { useState } from "react";
const navItems = [
  { screen: "dashboard", label: "Overview", icon: "home" },
  { screen: "projects", label: "Projects", icon: "folder" },
  { screen: "board", label: "Board", icon: "columns" },
  { screen: "backlog", label: "Sprints & backlog", icon: "layers" },
  { screen: "analytics", label: "Analytics", icon: "chart" },
  { screen: "team", label: "Team", icon: "users" }
];
const iconPaths = {
  home: <><path d="m3 11 9-8 9 8" /><path d="M5 10v10h14V10M9 20v-6h6v6" /></>,
  folder: <><path d="M3 6h6l2 2h10v11H3z" /><path d="M3 6V4h6l2 2" /></>,
  columns: <><rect x="3" y="4" width="7" height="16" rx="1" /><rect x="14" y="4" width="7" height="16" rx="1" /></>,
  layers: <><path d="m12 3-9 5 9 5 9-5z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
  chart: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.83 2.83-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1.03 1.56V21h-4v-.09A1.7 1.7 0 0 0 9 19.37a1.7 1.7 0 0 0-1.88.34l-.06.06-2.83-2.83.06-.06A1.7 1.7 0 0 0 4.6 15 1.7 1.7 0 0 0 3.09 14H3v-4h.09A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.88l-.06-.06 2.83-2.83.06.06A1.7 1.7 0 0 0 9 4.6 1.7 1.7 0 0 0 10 3.09V3h4v.09A1.7 1.7 0 0 0 15 4.6a1.7 1.7 0 0 0 1.88-.34l.06-.06 2.83 2.83-.06.06A1.7 1.7 0 0 0 19.4 9 1.7 1.7 0 0 0 20.91 10H21v4h-.09A1.7 1.7 0 0 0 19.4 15Z" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  chevron: <path d="m9 18 6-6-6-6" />,
  more: <><circle cx="5" cy="12" r="1" fill="currentColor" /><circle cx="12" cy="12" r="1" fill="currentColor" /><circle cx="19" cy="12" r="1" fill="currentColor" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  x: <path d="m6 6 12 12M18 6 6 18" />,
  eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="2.5" /></>,
  filter: <path d="M4 5h16l-6 7v6l-4 2v-8z" />,
  list: <path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />,
  grid: <><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /></>,
  spark: <path d="m12 3 1.4 4.6L18 9l-4.6 1.4L12 15l-1.4-4.6L6 9l4.6-1.4zM18 15l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8z" />,
  logout: <path d="M10 17l5-5-5-5M15 12H3M14 3h7v18h-7" />
};
function Icon({ name, size = 18 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{iconPaths[name]}</svg>;
}
function Avatar({ initials, small = false }) {
  const colors = { MC: "#e0e7ff", JB: "#dcfce7", AK: "#fef3c7", RS: "#fce7f3", NG: "#dbeafe", OL: "#ede9fe" };
  return <span className={`avatar ${small ? "avatar-sm" : ""}`} style={{ background: colors[initials] || "#e5e7eb" }}>{initials}</span>;
}
function Badge({ children, tone = "gray" }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}
function Logo() {
  return <span className="logo-mark"><i /><i /><i /><i /></span>;
}
function Sidebar({ onWorkspace, workspace, user, screen, setScreen, collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  return <>
      {mobileOpen && <button className="mobile-scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}
      <aside className={`sidebar ${collapsed ? "collapsed" : ""} ${mobileOpen ? "mobile-open" : ""}`}>
        <div className="sidebar-top"><div className="brand"><Logo /><strong>TaskMatrix</strong></div><button className="icon-btn collapse" onClick={() => setCollapsed(!collapsed)}><Icon name="chevron" size={16} /></button></div>
        <button className="workspace" aria-label="Select workspace" onClick={onWorkspace}><span className="workspace-logo">{workspace?.name?.[0] || "W"}</span><span><b>{workspace?.name || "Workspace"}</b><small>Workspace</small></span><Icon name="chevron" size={14} /></button>
        <nav>
          <p className="nav-label">Workspace</p>
          {navItems.map((item) => <button disabled={!['dashboard','board','projects'].includes(item.screen)} title={!['dashboard','board','projects'].includes(item.screen) ? "Unavailable this sprint" : item.label} key={item.screen} className={screen === item.screen ? "active" : ""} onClick={() => {
    setScreen(item.screen);
    setMobileOpen(false);
  }}><Icon name={item.icon} /><span>{item.label}</span>{item.screen === "projects" && null}</button>)}
          <p className="nav-label second">Manage</p>
          <button disabled title="Unavailable this sprint" className={screen === "settings" ? "active" : ""} onClick={() => setScreen("settings")}><Icon name="settings" /><span>Settings</span></button>
          <button disabled title="Unavailable this sprint" className={screen === "design" ? "active" : ""} onClick={() => setScreen("design")}><Icon name="spark" /><span>Design system</span></button>
        </nav>
        <div className="sidebar-bottom"><div className="user"><Avatar initials={user.displayName.split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase()} /><span><b>{user.displayName}</b><small>{user.email}</small></span></div></div>
      </aside>
    </>;
}
function Header({ user, title, openMenu, onCreate }) {
  const [profile, setProfile] = useState(false);
  return <header className="topbar">
    <button className="icon-btn mobile-menu" onClick={openMenu}><Icon name="menu" /></button>
    <div className="crumb"><span>TaskMatrix</span><Icon name="chevron" size={13} /><b>{title}</b></div>

    <button disabled title="Search unavailable this sprint" className="global-search"><Icon name="search" size={16} /><span>Search anything...</span><kbd>⌘ K</kbd></button>
    <div className="top-actions"><button className="btn btn-primary create-top" onClick={onCreate}><Icon name="plus" size={16} /> Create</button><button disabled title="Notifications unavailable this sprint" className="icon-btn notification"><Icon name="bell" size={19} /></button><button aria-label="Account menu" className="profile-trigger" onClick={() => setProfile(!profile)}><Avatar initials={user.displayName.split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase()} small /><Icon name="chevron" size={12} /></button></div>
    {profile && <div className="profile-menu"><div><Avatar initials={user.displayName.split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase()} /><span><b>{user.displayName}</b><small>{user.email}</small></span></div><button disabled>Account settings · Unavailable</button><button onClick={() => { localStorage.removeItem(tokenKey); window.location.replace('/login'); }}><Icon name="logout" /> Log out</button></div>}
  </header>;
}
function PageHeader({ eyebrow, title, description, actions }) {
  return <div className="page-header"><div>{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h1>{title}</h1>{description && <p>{description}</p>}</div>{actions && <div className="page-actions">{actions}</div>}</div>;
}
function Modal({ title, close, children }) {
  return <><button className="modal-scrim" onClick={close} aria-label="Close modal" /><div role="dialog" aria-modal="true" aria-label={title} className="modal"><div className="modal-head"><h2>{title}</h2><button className="icon-btn" onClick={close}><Icon name="x" /></button></div>{children}</div></>;
}
export { Icon, Logo, Sidebar, Header, PageHeader, Modal, Badge };
