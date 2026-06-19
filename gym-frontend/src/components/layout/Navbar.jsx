import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, Moon, Sun, Search, LogOut, User, Settings, UserCircle } from "lucide-react";
import NotificationBell from "../NotificationBell";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { useLocation } from "react-router-dom";
import { NAV_LINKS } from "../../constants";
import toast from "react-hot-toast";

export default function Navbar({ onMenuClick, onSearchToggle }) {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const currentPage = NAV_LINKS.find((l) => {
    if (l.path === "/dashboard") return location.pathname === "/dashboard";
    return location.pathname.startsWith(l.path);
  });

  async function handleLogout() {
    await logout();
    toast.success("Logged out");
    navigate("/login");
  }

  const initials = user
    ? `${(user.firstName || "")[0] || ""}${(user.lastName || "")[0] || ""}`
    : "A";

  return (
    <header className="sticky top-0 z-30 h-16 bg-base-100/80 backdrop-blur-md border-b border-base-200 flex items-center justify-between px-4 lg:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="btn btn-ghost btn-sm btn-square lg:hidden"
        >
          <Menu size={20} />
        </button>
        <div>
          <h1 className="text-lg font-semibold">
            {currentPage?.label || "FitFlow"}
          </h1>
          <p className="text-xs text-base-content/50 hidden sm:block">
            {currentPage?.label === "Dashboard"
              ? "Your gym at a glance"
              : `Manage ${currentPage?.label?.toLowerCase() || "your gym"}`}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onSearchToggle}
          className="btn btn-ghost btn-sm btn-square hidden sm:flex"
        >
          <Search size={18} />
        </button>

        <NotificationBell />

        <button
          onClick={toggleTheme}
          className="btn btn-ghost btn-sm btn-square"
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen((p) => !p)}
            className="avatar placeholder ml-2 cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full bg-primary text-primary-content text-xs font-medium flex items-center justify-center">
              {initials || "A"}
            </div>
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 top-full mt-2 w-56 bg-base-100 rounded-xl border border-base-200 shadow-xl z-50 animate-fade-in">
              <div className="px-4 py-3 border-b border-base-200">
                <p className="text-sm font-medium">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-base-content/50 truncate">
                  {user?.email}
                </p>
              </div>
              <div className="py-1">
                <button
                  onClick={() => { setDropdownOpen(false); navigate("/profile"); }}
                  className="w-full px-4 py-2 text-sm text-left flex items-center gap-3 hover:bg-base-200"
                >
                  <UserCircle size={16} />
                  Profile
                </button>
                <button
                  onClick={() => { setDropdownOpen(false); navigate("/settings"); }}
                  className="w-full px-4 py-2 text-sm text-left flex items-center gap-3 hover:bg-base-200"
                >
                  <Settings size={16} />
                  Settings
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full px-4 py-2 text-sm text-left flex items-center gap-3 hover:bg-base-200 text-error"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
