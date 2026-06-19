import { NavLink } from "react-router-dom";
import { NAV_LINKS, AI_LINKS, MANAGEMENT_LINKS } from "../../constants";
import { X, Dumbbell, ChevronLeft, Sparkles, Wrench } from "lucide-react";
import { useState } from "react";

export default function Sidebar({ collapsed, mobileOpen, onClose, onToggle }) {
  const [aiOpen, setAiOpen] = useState(true);
  const [mgmtOpen, setMgmtOpen] = useState(true);

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
      isActive
        ? "bg-primary text-primary-content shadow-sm"
        : "text-base-content/70 hover:bg-base-200 hover:text-base-content"
    }`;

  const renderLinks = (links) => links.map((link) => (
    <NavLink key={link.path} to={link.path} end={link.path === "/dashboard"}
      className={linkClass} onClick={mobileOpen ? onClose : undefined} title={collapsed ? link.label : undefined}>
      <link.icon size={20} strokeWidth={1.5} />
      {!collapsed && <span>{link.label}</span>}
    </NavLink>
  ));

  const groupToggle = (open, setter) => {
    if (collapsed) return;
    setter(!open);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between h-16 px-4 border-b border-base-200">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Dumbbell size={18} className="text-primary-content" />
          </div>
          {!collapsed && <span className="font-bold text-lg tracking-tight">FitFlow</span>}
        </div>
        {mobileOpen && <button onClick={onClose} className="btn btn-ghost btn-sm btn-square"><X size={18} /></button>}
      </div>

      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {renderLinks(NAV_LINKS)}

        {!collapsed && (
          <>
            <button onClick={() => setAiOpen(!aiOpen)} className="flex items-center gap-2 w-full px-3 py-2 mt-3 text-xs font-semibold uppercase tracking-wider text-base-content/40 hover:text-base-content/60">
              <Sparkles size={14} /> AI Features
              <ChevronLeft size={14} className={`ml-auto transition-transform ${aiOpen ? "-rotate-90" : ""}`} />
            </button>
            {aiOpen && renderLinks(AI_LINKS)}

            <button onClick={() => setMgmtOpen(!mgmtOpen)} className="flex items-center gap-2 w-full px-3 py-2 mt-2 text-xs font-semibold uppercase tracking-wider text-base-content/40 hover:text-base-content/60">
              <Wrench size={14} /> Management
              <ChevronLeft size={14} className={`ml-auto transition-transform ${mgmtOpen ? "-rotate-90" : ""}`} />
            </button>
            {mgmtOpen && renderLinks(MANAGEMENT_LINKS)}
          </>
        )}
      </nav>

      <div className="p-3 border-t border-base-200">
        <button onClick={onToggle} className="btn btn-ghost btn-sm w-full justify-start gap-3 text-base-content/70">
          <ChevronLeft size={20} strokeWidth={1.5} />
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className={`hidden lg:flex flex-col bg-base-100 border-r border-base-200 h-screen transition-all duration-300 ${collapsed ? "w-[68px]" : "w-64"}`}>
        {sidebarContent}
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={onClose} />
          <aside className="relative w-72 h-full bg-base-100 shadow-2xl animate-fade-in">{sidebarContent}</aside>
        </div>
      )}
    </>
  );
}
