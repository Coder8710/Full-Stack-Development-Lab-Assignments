import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { motion } from "framer-motion";
import { Sun, Moon, LogOut, Shield, CalendarDays, Menu, X } from "lucide-react";
import { useState } from "react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate("/");
  }

  function handleEventsClick() {
    setMobileOpen(false);
    navigate("/events");
  }

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="sticky top-0 z-50 glass-card border-x-0 border-t-0 rounded-none"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/25 group-hover:shadow-indigo-500/40 transition-shadow duration-300">
              <CalendarDays className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold gradient-text hidden sm:block">
              Event Review System
            </span>
            <span className="text-lg font-bold gradient-text sm:hidden">ERS</span>
          </Link>

          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={handleEventsClick}
              className="btn-ghost px-4 py-2 text-sm flex items-center gap-2"
            >
              <CalendarDays className="w-4 h-4" />
              Events
            </button>

            {user?.role === "admin" && (
              <Link
                to="/admin"
                className="btn-ghost px-4 py-2 text-sm flex items-center gap-2"
              >
                <Shield className="w-4 h-4" />
                Admin
              </Link>
            )}

            <button
              onClick={toggle}
              className="btn-ghost p-2 ml-1"
              aria-label="Toggle dark mode"
            >
              {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {user ? (
              <div className="flex items-center gap-3 ml-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-sm font-bold shadow-md">
                  {user.name?.[0]?.toUpperCase()}
                </div>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-200 hidden lg:block">
                  {user.name}
                </span>
                <button onClick={handleLogout} className="btn-ghost p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20">
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 ml-2">
                <Link to="/login" className="btn-ghost px-4 py-2 text-sm">
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="btn-primary px-4 py-2 text-sm"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          <div className="flex md:hidden items-center gap-2">
            <button onClick={toggle} className="btn-ghost p-2" aria-label="Toggle dark mode">
              {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button onClick={() => setMobileOpen(!mobileOpen)} className="btn-ghost p-2">
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden pb-4 border-t border-gray-200/50 dark:border-gray-700/50 pt-3 space-y-1"
          >
            <button onClick={handleEventsClick} className="block btn-ghost px-4 py-2.5 text-sm w-full text-left">
              Events
            </button>
            {user?.role === "admin" && (
              <Link to="/admin" onClick={() => setMobileOpen(false)} className="block btn-ghost px-4 py-2.5 text-sm w-full text-left">
                Admin Panel
              </Link>
            )}
            {user ? (
              <>
                <div className="px-4 py-2.5 text-sm text-gray-500 dark:text-gray-400">
                  Signed in as <strong>{user.name}</strong>
                </div>
                <button onClick={() => { handleLogout(); setMobileOpen(false); }} className="block btn-ghost px-4 py-2.5 text-sm w-full text-left text-red-500">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="block btn-ghost px-4 py-2.5 text-sm w-full text-left">
                  Login
                </Link>
                <Link to="/signup" onClick={() => setMobileOpen(false)} className="block btn-primary px-4 py-2.5 text-sm w-full text-center mt-2">
                  Sign Up
                </Link>
              </>
            )}
          </motion.div>
        )}
      </div>
    </motion.nav>
  );
}
