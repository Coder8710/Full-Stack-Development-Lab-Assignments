import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import {
  Stethoscope, LogOut, User, LayoutDashboard, CalendarCheck,
  Bell, Heart, Info, Menu, X, Users, Stethoscope as DoctorIcon,
  Moon, Sun, BarChart3, Home
} from "lucide-react";

function Navbar({ currentPage, onNavigate, darkMode, onToggleDark }) {
  const { user, logout } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (user) {
      api.notifications.getAll({ limit: 1 }).then((data) => {
        setUnreadCount(data.unreadCount);
      }).catch(() => {});
    }
  }, [user, currentPage]);

  const navItems = [
    { id: "landing", label: "Home", icon: Home, auth: false },
    { id: "home", label: "Doctors", icon: Stethoscope, auth: false },
    { id: "doctor-analytics", label: "Analytics", icon: BarChart3, auth: false },
    { id: "my-appointments", label: "Appointments", icon: CalendarCheck, auth: true },
    { id: "favorites", label: "Favorites", icon: Heart, auth: true },
    { id: "notifications", label: "Notifications", icon: Bell, auth: true, badge: unreadCount },
    { id: "about", label: "About", icon: Info, auth: false }
  ];

  const adminItems = [
    { id: "admin", label: "Dashboard", icon: LayoutDashboard },
    { id: "admin-doctors", label: "Doctors", icon: DoctorIcon },
    { id: "admin-users", label: "Users", icon: Users }
  ];

  return (
    <nav className={`sticky top-0 z-50 transition-all duration-300 ${
      scrolled
        ? "bg-white/90 backdrop-blur-xl shadow-lg shadow-slate-200/50"
        : "bg-white/70 backdrop-blur-md"
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <button
            onClick={() => onNavigate("landing")}
            className="flex items-center gap-2.5 cursor-pointer bg-transparent border-none group"
          >
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:shadow-blue-500/40 transition-all group-hover:scale-110">
              <Stethoscope className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">DocBook</span>
          </button>

          <div className="hidden md:flex items-center gap-1">
            {navItems.filter((i) => !i.auth || user).map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`relative flex items-center gap-1.5 text-sm font-medium cursor-pointer bg-transparent border-none px-3 py-2 rounded-xl transition-all duration-200 ${
                    isActive
                      ? "text-blue-600 bg-blue-50"
                      : "text-slate-500 hover:text-blue-600 hover:bg-blue-50/50"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                  {item.badge > 0 && (
                    <span className="absolute -top-1 -right-1 sm:static sm:ml-0.5 w-5 h-5 sm:w-auto sm:h-auto sm:px-1.5 bg-gradient-to-r from-rose-500 to-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-lg shadow-rose-500/30 animate-pulse">
                      {item.badge > 9 ? "9+" : item.badge}
                    </span>
                  )}
                  {isActive && (
                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full"></div>
                  )}
                </button>
              );
            })}

            {user?.role === "admin" && (
              <div className="flex items-center gap-1 ml-2 pl-3 border-l border-slate-200">
                {adminItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentPage === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => onNavigate(item.id)}
                      className={`flex items-center gap-1 text-sm font-medium cursor-pointer bg-transparent border-none px-2.5 py-2 rounded-xl transition-all ${
                        isActive
                          ? "text-purple-600 bg-purple-50"
                          : "text-slate-500 hover:text-purple-600 hover:bg-purple-50/50"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onToggleDark}
              className="p-2.5 rounded-xl hover:bg-slate-100 bg-transparent border-none cursor-pointer transition-all hover:scale-110"
              title={darkMode ? "Light mode" : "Dark mode"}
            >
              {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-slate-400" />}
            </button>

            {user ? (
              <div className="hidden md:flex items-center gap-2">
                <button
                  onClick={() => onNavigate("profile")}
                  className="flex items-center gap-2 cursor-pointer bg-transparent border-none hover:bg-slate-50 px-3 py-1.5 rounded-xl transition-all group"
                >
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-md group-hover:shadow-lg transition-all">
                    <User className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-sm font-medium text-slate-700">{user.name}</span>
                  {user.role === "admin" && (
                    <span className="text-[10px] bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 px-2 py-0.5 rounded-lg font-semibold">Admin</span>
                  )}
                </button>
                <button
                  onClick={logout}
                  className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl cursor-pointer bg-transparent border-none transition-all"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <button
                  onClick={() => onNavigate("login")}
                  className="text-sm text-blue-600 hover:text-blue-800 font-semibold cursor-pointer bg-transparent border-none px-4 py-2 rounded-xl hover:bg-blue-50 transition-all"
                >
                  Login
                </button>
                <button
                  onClick={() => onNavigate("signup")}
                  className="text-sm bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-5 py-2.5 rounded-xl hover:from-blue-600 hover:to-cyan-600 cursor-pointer border-none transition-all shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 font-semibold"
                >
                  Sign Up
                </button>
              </div>
            )}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2.5 rounded-xl hover:bg-slate-100 bg-transparent border-none cursor-pointer transition-all"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden pb-4 space-y-1 border-t border-slate-100 pt-3">
            {navItems.filter((i) => !i.auth || user).map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => { onNavigate(item.id); setMobileMenuOpen(false); }}
                  className={`w-full flex items-center gap-2.5 text-sm font-medium cursor-pointer bg-transparent border-none px-4 py-3 rounded-xl text-left transition-all ${
                    isActive ? "bg-blue-50 text-blue-600" : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                  {item.badge > 0 && (
                    <span className="ml-auto bg-rose-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{item.badge}</span>
                  )}
                </button>
              );
            })}

            {user?.role === "admin" && (
              <>
                <div className="px-4 py-2 pt-3">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Admin Panel</p>
                </div>
                {adminItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentPage === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => { onNavigate(item.id); setMobileMenuOpen(false); }}
                      className={`w-full flex items-center gap-2.5 text-sm font-medium cursor-pointer bg-transparent border-none px-4 py-3 rounded-xl text-left transition-all ${
                        isActive ? "bg-purple-50 text-purple-600" : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </button>
                  );
                })}
              </>
            )}

            {user ? (
              <>
                <button
                  onClick={() => { onNavigate("profile"); setMobileMenuOpen(false); }}
                  className="w-full flex items-center gap-2.5 text-sm font-medium cursor-pointer bg-transparent border-none px-4 py-3 rounded-xl text-left text-slate-600 hover:bg-slate-50"
                >
                  <User className="w-4 h-4" />
                  Profile
                </button>
                <button
                  onClick={logout}
                  className="w-full flex items-center gap-2.5 text-sm font-medium cursor-pointer bg-transparent border-none px-4 py-3 rounded-xl text-left text-red-500 hover:bg-red-50"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </>
            ) : (
              <div className="flex gap-2 px-4 pt-3">
                <button
                  onClick={() => { onNavigate("login"); setMobileMenuOpen(false); }}
                  className="flex-1 text-sm text-blue-600 font-semibold py-2.5 rounded-xl border-2 border-blue-200 bg-transparent cursor-pointer hover:bg-blue-50 transition-all"
                >
                  Login
                </button>
                <button
                  onClick={() => { onNavigate("signup"); setMobileMenuOpen(false); }}
                  className="flex-1 text-sm bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold py-2.5 rounded-xl border-none cursor-pointer shadow-lg shadow-blue-500/20"
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
