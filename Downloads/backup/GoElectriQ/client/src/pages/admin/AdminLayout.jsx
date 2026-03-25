import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Car,
  Calendar,
  Package,
  BarChart3,
  Menu,
  X,
  MessageSquare,
  LogOut,
  Settings,
  CreditCard,
  Home,
  User,
  DollarSign,
} from 'lucide-react';

const AdminLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const location = useLocation();
  const navigate = useNavigate();

  // Handle window resize for responsive sidebar
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      // Close sidebar on mobile by default
      if (mobile) {
        setSidebarOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Close sidebar when route changes on mobile
  useEffect(() => {
    if (isMobile) {
      setSidebarOpen(false);
    }
  }, [location, isMobile]);

  const navItems = [
    { path: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/admin/users', label: 'Users', icon: Users },
      // { path: '/admin/drivers', label: 'Drivers', icon: Car },
    { path: '/admin/bookings', label: 'Ride Bookings', icon: Calendar },
    { path: '/admin/tours', label: 'Tours Bookings', icon: Calendar },
    { path: '/admin/packages', label: 'Packages', icon: Package },
    { path: '/admin/pricing', label: 'Pricing & Rates', icon: DollarSign },
    { path: '/admin/payments', label: 'Payments', icon: CreditCard },
    { path: '/admin/feedback', label: 'Feedback', icon: MessageSquare },
    { path: '/admin/settings', label: 'Settings', icon: Settings },
    { path: '/admin/profile', label: 'My Profile', icon: User },
  ];

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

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
        } bg-white dark:bg-gray-800 shadow-lg transition-all duration-300 flex flex-col overflow-hidden md:w-64 md:z-0 z-50`}
      >
        {/* Logo for Desktop */}
        <button
          onClick={() => navigate('/')}
          className="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-center hover:opacity-80 transition-opacity cursor-pointer"
          aria-label="Go to Home"
        >
          <img 
            src="/vite.svg" 
            alt="GoElectriQ Logo" 
            className="h-10 w-auto object-contain dark:invert"
          />
        </button>

        {/* Navigation Items */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => isMobile && setSidebarOpen(false)}
                className={`flex items-center px-4 py-3 rounded-lg transition whitespace-nowrap ${
                  isActive(item.path)
                    ? 'bg-blue-500 text-white'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                <Icon size={20} />
                <span className="ml-3 font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom Buttons */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700 space-y-2">
          <button
            onClick={() => navigate('/')}
            className="w-full flex items-center justify-center px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg transition font-medium"
          >
            <Home size={20} />
            <span className="ml-2">Go to Home</span>
          </button>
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

        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          <div className="p-4 md:p-8 w-full">{children}</div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
