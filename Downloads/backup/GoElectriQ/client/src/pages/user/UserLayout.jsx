import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  LayoutDashboard,
  User,
  CreditCard,
  MapPin,
  Calendar,
  Settings,
  Menu,
  X,
  LogOut,
  Home,
} from 'lucide-react';

const UserLayout = ({ children }) => {
  const isMobileInit = window.innerWidth < 768;
  const [sidebarOpen, setSidebarOpen] = useState(!isMobileInit); // Open on desktop, closed on mobile
  const [isMobile, setIsMobile] = useState(isMobileInit);
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const navItems = [
    { path: '/user/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/user/profile', label: 'Profile', icon: User },
    { path: '/user/bookings', label: 'My Bookings', icon: Calendar },
    { path: '/user/payments', label: 'Payments', icon: CreditCard },
  ];

  const isActive = (path) => location.pathname === path;

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  // Handle window resize for responsive sidebar
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      // Open sidebar on desktop, close on mobile
      setSidebarOpen(!mobile);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Close sidebar when route changes on mobile only
  useEffect(() => {
    if (isMobile) {
      setSidebarOpen(false);
    }
  }, [location.pathname, isMobile]);

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900">
      {/* Overlay for mobile */}
      {isMobile && sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'w-64' : 'w-0'
        } bg-white dark:bg-gray-800 shadow-lg transition-all duration-300 flex flex-col overflow-hidden z-50`}
      >
        {/* Logo */}
        <Link to="/" className="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-center hover:opacity-80 transition">
          <img 
            src="/vite.svg" 
            alt="GoElectriQ Logo" 
            className="h-10 w-auto object-contain dark:invert"
          />
        </Link>

        {/* Navigation Items */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <Link
            to="/"
            onClick={() => isMobile && setSidebarOpen(false)}
            className={`flex items-center px-4 py-3 rounded-lg transition whitespace-nowrap ${
              location.pathname === '/'
                ? 'bg-green-500 text-white'
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            <Home size={20} />
            <span className="ml-3 font-medium">Home</span>
          </Link>

          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => isMobile && setSidebarOpen(false)}
                className={`flex items-center px-4 py-3 rounded-lg transition whitespace-nowrap ${
                  isActive(item.path)
                    ? 'bg-green-500 text-white'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                <Icon size={20} />
                <span className="ml-3 font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center px-4 py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg transition font-medium"
          >
            <LogOut size={20} />
            <span className="ml-2">Logout</span>
          </button>
        </div>
      </aside>

      {/* Right Section */}
      <div className="flex flex-col flex-1 overflow-hidden relative">
        {/* Mobile Header */}
        <div className="md:hidden bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between gap-4 p-4 z-30 relative">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
            aria-label="Toggle menu"
          >
            {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          <img 
            src="/vite.svg" 
            alt="GoElectriQ Logo" 
            className="h-8 w-auto object-contain dark:invert"
          />
        </div>

        {/* Desktop Header */}
        <div className="hidden md:flex bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 items-center justify-between px-8 py-4 z-20">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
              aria-label="Toggle menu"
            >
              {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Welcome Back</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">{user?.name || 'User'}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900 dark:text-white">{user?.email}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Last active now</p>
            </div>
            <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white font-bold">
              {user?.name?.charAt(0) || 'U'}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          <div className="p-4 md:p-8 w-full">{children}</div>
        </main>
      </div>
    </div>
  );
};

export default UserLayout;
