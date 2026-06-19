import { useTheme } from "../context/ThemeContext";
import { Moon, Sun, Monitor } from "lucide-react";
import toast from "react-hot-toast";

export default function Settings() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-base-content/60 mt-0.5">Manage your preferences</p>
      </div>

      <div className="bg-base-100 rounded-2xl border border-base-200 p-6 shadow-sm space-y-6">
        <h2 className="font-semibold text-lg">Appearance</h2>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {theme === "dark" ? (
              <Moon size={20} className="text-base-content/60" />
            ) : (
              <Sun size={20} className="text-base-content/60" />
            )}
            <div>
              <p className="font-medium">Theme</p>
              <p className="text-sm text-base-content/50">
                Current: {theme === "dark" ? "Dark Mode" : "Light Mode"}
              </p>
            </div>
          </div>
          <button onClick={toggleTheme} className="btn btn-outline btn-sm">
            Switch to {theme === "dark" ? "Light" : "Dark"}
          </button>
        </div>
      </div>

      <div className="bg-base-100 rounded-2xl border border-base-200 p-6 shadow-sm space-y-6">
        <h2 className="font-semibold text-lg">About</h2>
        <div className="space-y-2 text-sm">
          <p><span className="text-base-content/50">App:</span> FitFlow — Gym Management</p>
          <p><span className="text-base-content/50">Version:</span> 1.0.0</p>
          <p><span className="text-base-content/50">Backend API:</span> {import.meta.env.VITE_API_URL || "http://localhost:8000"}</p>
          <p><span className="text-base-content/50">Stack:</span> React + Vite + Tailwind + DaisyUI</p>
        </div>
      </div>
    </div>
  );
}
