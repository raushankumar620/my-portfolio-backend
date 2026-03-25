import React, { useEffect } from "react";
import {
  Moon,
  Sun,
  User,
  Home,
  Briefcase,
  Wallet,
  MapPin,
  LogOut,
  LayoutDashboard,
  Package,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const Navbar = () => {
  const { theme, toggleTheme } = useTheme();
  const darkMode = theme === "dark";
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();

  // Retry-based scroll so section navigation works even if DOM renders a bit late.
  const scrollToSection = (id, retries = 25) => {
    const section = document.getElementById(id);

    if (section) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    if (retries > 0) {
      setTimeout(() => scrollToSection(id, retries - 1), 120);
    }
  };

  // ✅ Navigate + scroll logic (FIXED)
  const goToSection = (sectionId) => {
    sessionStorage.setItem("goelectriq-scroll-target", sectionId);

    if (location.pathname === "/") {
      scrollToSection(sectionId);

      if (location.hash !== `#${sectionId}`) {
        navigate({ pathname: "/", hash: `#${sectionId}` }, { replace: true });
      }
    } else {
      navigate({ pathname: "/", hash: `#${sectionId}` }, { state: { scrollTo: sectionId } });
    }
  };

  const navigateToPage = (path) => {
    if (location.pathname !== path) {
      navigate(path);
    }
  };

  const isPathActive = (path) => location.pathname === path;

  const isAdminUser = isAuthenticated && user?.role === "admin";
  const isLoggedInUser = isAuthenticated && user?.role !== "admin";
  const profileImageSrc = user?.profileImage || user?.avatar || user?.profilePic || "";

  const mobileNavItems = isAdminUser
    ? [
        { icon: Home, label: "Home", path: "/" },
        { icon: LayoutDashboard, label: "My Dashboard", path: "/admin" },
        { icon: User, label: "Profile", path: "/admin/profile" },
        { icon: Package, label: "Package", path: "/admin/packages" },
      ]
    : isLoggedInUser
    ? [
        { icon: Home, label: "Home", path: "/" },
        { icon: Briefcase, label: "Services", path: "/services" },
        { icon: User, label: "My Profile", path: "/user/profile" },
        { icon: MapPin, label: "Tours", path: "/tours" },
      ]
    : [
        { icon: Home, label: "Home", path: "/" },
        { icon: Briefcase, label: "Services", path: "/services" },
        { icon: Wallet, label: "Pricing", path: "/pricing" },
        { icon: MapPin, label: "Tours", path: "/tours" },
      ];

  // ✅ IMPORTANT: Page load ke baad scroll restore
  useEffect(() => {
    const hashTarget = location.hash ? location.hash.slice(1) : "";
    const target =
      sessionStorage.getItem("goelectriq-scroll-target") ||
      location.state?.scrollTo ||
      hashTarget;

    if (target && location.pathname === "/") {
      const timer = setTimeout(() => {
        scrollToSection(target);
        sessionStorage.removeItem("goelectriq-scroll-target");
      }, 120);

      return () => clearTimeout(timer);
    }
  }, [location.pathname, location.hash, location.state]);

  return (
    <>
      {/* ================= MOBILE HEADER (TOP) ================= */}
      <div
        className={`fixed top-0 left-0 right-0 h-16 flex md:hidden items-center justify-between px-4 z-50 border-b ${
          darkMode ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"
        }`}
      >
        {/* Logo */}
        <div
          className="text-lg font-bold flex items-center gap-2 cursor-pointer"
          onClick={() => navigate("/")}
        >
          <img src="/vite.svg" alt="Goelectriq Logo" className="h-7 w-7" />
          <span className={darkMode ? "text-white" : "text-black"}>
            Go ElectriQ
          </span>
        </div>

        {/* Theme Toggle + Auth Action */}
        <div className="flex items-center space-x-2">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className={`p-1.5 rounded-full ${
              darkMode
                ? "bg-gray-700 text-yellow-400"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {isAuthenticated ? (
            <button
              onClick={() =>
                navigate(user?.role === "admin" ? "/admin/profile" : "/user/profile")
              }
              className={`p-2 rounded-full transition ${
                darkMode
                  ? "bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"
                  : "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
              }`}
              aria-label="Open profile"
            >
              {profileImageSrc ? (
                <img
                  src={profileImageSrc}
                  alt="Profile"
                  className="h-6 w-6 rounded-full object-cover border border-emerald-400/50"
                />
              ) : (
                <User size={16} />
              )}
            </button>
          ) : (
            <button
              onClick={() => navigate("/login")}
              className="bg-gradient-to-r from-emerald-500 to-blue-600 text-white px-3 py-1.5 rounded-full text-xs font-bold hover:scale-105 transition"
            >
              Login
            </button>
          )}
        </div>
      </div>

      {/* ❌ REMOVED TOP SPACER */}

      {/* ================= DESKTOP NAVBAR ================= */}
      <nav
        className={`hidden md:flex items-center justify-between px-4 md:px-12 py-4 border-b ${
          darkMode
            ? "border-gray-700 bg-gray-800/80 text-white"
            : "border-emerald-100 bg-white/80 text-black"
        } backdrop-blur-md sticky top-0 z-50 transition-colors duration-300`}
      >
        {/* Logo */}
        <div
          className="text-xl md:text-2xl font-bold flex items-center gap-2 cursor-pointer"
          onClick={() => navigate("/")}
        >
          <img
            src="/vite.svg"
            alt="Goelectriq Logo"
            className="h-8 w-8 md:h-10 md:w-10"
          />
          <span className={darkMode ? "text-white" : "text-black"}>
            Go ElectriQ
          </span>
        </div>

        {/* Menu */}
        <div className="hidden md:flex items-center space-x-8 text-sm font-medium">
          <button
            onClick={() => navigateToPage("/services")}
            className={`transition ${isPathActive('/services') ? 'text-emerald-600' : 'hover:text-emerald-500'}`}
          >
            Services
          </button>

          <button
            onClick={() => navigateToPage("/tours")}
            className={`transition ${isPathActive('/tours') ? 'text-emerald-600' : 'hover:text-emerald-500'}`}
          >
            Tours
          </button>

          <button
            onClick={() => navigateToPage("/pricing")}
            className={`transition ${isPathActive('/pricing') ? 'text-emerald-600' : 'hover:text-emerald-500'}`}
          >
            Pricing
          </button>

          <button
            onClick={() => navigateToPage("/reviews")}
            className={`transition ${isPathActive('/reviews') ? 'text-emerald-600' : 'hover:text-emerald-500'}`}
          >
            Reviews
          </button>

          <button
            onClick={() => navigateToPage("/contact")}
            className={`transition ${isPathActive('/contact') ? 'text-emerald-600' : 'hover:text-emerald-500'}`}
          >
            Contact
          </button>
        </div>

        {/* Right Side */}
        <div className="flex items-center space-x-3">
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-full ${
              darkMode
                ? "bg-gray-700 text-yellow-400"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {isAuthenticated ? (
            <>
              <button
                onClick={() => navigate(user?.role === 'admin' ? '/admin' : '/user/dashboard')}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500 text-white hover:scale-105 transition"
              >
                <User size={16} />
                Dashboard
              </button>
              <button
                onClick={logout}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-red-500 text-white hover:scale-105 transition"
              >
                <LogOut size={16} />
                Logout
              </button>
            </>
          ) : (
            <button
              onClick={() => navigate("/login")}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500 text-white hover:scale-105 transition"
            >
              <User size={16} />
              Login
            </button>
          )}
        </div>
      </nav>

      {/* ================= MOBILE BOTTOM NAVIGATION ================= */}
      <div
        className={`fixed bottom-0 left-0 right-0 flex justify-around py-1.5 px-2 z-50 border-t transition-all md:hidden ${
          darkMode
            ? "bg-gradient-to-t from-gray-900 to-gray-800 border-emerald-500/20"
            : "bg-gradient-to-t from-white to-gray-50 border-blue-100"
        }`}
      >
        {mobileNavItems.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => navigateToPage(item.path)}
            className="flex flex-col items-center gap-1 cursor-pointer transition-all transform hover:scale-110"
          >
            <div
              className={`p-2 px-4 sm:px-6 rounded-2xl transition-all ${
                isPathActive(item.path)
                  ? darkMode
                    ? "bg-gradient-to-br from-emerald-500/30 to-teal-600/30 text-emerald-300"
                    : "bg-gradient-to-br from-lime-100 to-emerald-100 text-lime-700"
                  : darkMode
                  ? "text-gray-400 hover:text-emerald-300"
                  : "text-gray-400 hover:text-emerald-600"
              }`}
            >
              <item.icon size={22} className={item.active ? "fill-current" : ""} />
            </div>
            <span
              className={`text-[10px] font-bold transition-colors ${
                isPathActive(item.path)
                  ? darkMode
                    ? "text-emerald-300"
                    : "text-emerald-700"
                  : darkMode
                  ? "text-white"
                  : "text-gray-600"
              }`}
            >
              {item.label}
            </span>
          </button>
        ))}
      </div>
    </>
  );
};

export default Navbar;
