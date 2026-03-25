import { useState, useEffect } from 'react';
import {
  Users,
  Calendar,
  DollarSign,
  TrendingUp,
  RefreshCw,
  Loader2,
  BarChart3,
  Car,
  Package,
  User,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import AdminLayout from './AdminLayout';
import { getAnalytics } from '../../services/adminService';

const DashboardPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const response = await getAnalytics();
      setAnalytics(response.data || {});
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
    setLoading(false);
  };

  useEffect(() => {
    // Initial fetch
    fetchAnalytics();

    // Set up auto-refresh interval (every 10 seconds for real-time updates)
    let intervalId;
    if (autoRefresh) {
      intervalId = setInterval(() => {
        fetchAnalytics();
      }, 10000); // 10 seconds
    }

    // Cleanup interval on unmount or when autoRefresh changes
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [autoRefresh]);

  const quickStats = [
    {
      title: 'Total Users',
      value: `${analytics?.totalUsers || 0}`,
      subtitle: `${analytics?.activeUsers || 0} active`,
      icon: Users,
      link: '/admin/users',
      color: 'bg-blue-500',
    },
    {
      title: 'Active Drivers',
      value: analytics?.activeDrivers || 0,
      icon: Car,
      link: '/admin/drivers',
      color: 'bg-green-500',
    },
    {
      title: 'Total Bookings',
      value: analytics?.totalBookings || 0,
      icon: Calendar,
      link: '/admin/bookings',
      color: 'bg-purple-500',
    },
    {
      title: 'Total Revenue',
      value: `₹${analytics?.totalRevenue || 0}`,
      icon: DollarSign,
      link: '/admin/analytics',
      color: 'bg-amber-500',
    },
  ];

  const recentStats = [
    {
      label: "Today's Bookings",
      value: analytics?.todayBookings || 0,
      icon: TrendingUp,
    },
    {
      label: 'Ride Bookings',
      value: analytics?.rideBookings || 0,
      icon: Calendar,
    },
    {
      label: 'Tour Bookings',
      value: analytics?.tourBookings || 0,
      icon: Package,
    },
    {
      label: 'Active Users',
      value: analytics?.activeUsers || 0,
      icon: Users,
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6 md:space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
              Welcome back, Admin!
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2 text-sm md:text-base">
              Here's your admin dashboard overview
              {lastUpdated && (
                <span className="block md:inline md:ml-2 text-xs text-gray-500 mt-1 md:mt-0">
                  (Last updated: {lastUpdated.toLocaleTimeString()})
                </span>
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 md:gap-3">
            <button
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={`flex items-center gap-2 px-3 md:px-4 py-2 rounded-lg transition text-sm md:text-base ${
                autoRefresh
                  ? 'bg-green-500 hover:bg-green-600 text-white'
                  : 'bg-gray-500 hover:bg-gray-600 text-white'
              }`}
              title={autoRefresh ? 'Auto-refresh ON' : 'Auto-refresh OFF'}
            >
              <RefreshCw size={16} className={autoRefresh ? 'animate-spin' : ''} />
              <span className="hidden md:inline">{autoRefresh ? 'Live' : 'Off'}</span>
            </button>
            <button
              onClick={fetchAnalytics}
              disabled={loading}
              className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-3 md:px-4 py-2 rounded-lg transition disabled:opacity-50 text-sm md:text-base"
            >
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
              <span className="hidden md:inline">Refresh</span>
            </button>
            <Link
              to="/profile"
              className="flex items-center gap-2 bg-purple-500 hover:bg-purple-600 text-white px-3 md:px-4 py-2 rounded-lg transition text-sm md:text-base"
            >
              <User size={16} />
              <span className="hidden md:inline">Profile</span>
            </Link>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
          {quickStats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Link
                key={index}
                to={stat.link}
                className="group bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-lg transition overflow-hidden"
              >
                <div className={`${stat.color} p-3 md:p-4 text-white`}>
                  <Icon size={24} className="md:w-8 md:h-8" />
                </div>
                <div className="p-3 md:p-4">
                  <p className="text-xs md:text-sm text-gray-600 dark:text-gray-400 font-medium">
                    {stat.title}
                  </p>
                  <p className="text-lg md:text-2xl font-bold text-gray-900 dark:text-white mt-1 md:mt-2 break-words">
                    {stat.value}
                  </p>
                  {stat.subtitle && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {stat.subtitle}
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>

        {/* Recent Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          {recentStats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div
                key={index}
                className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 md:p-6"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs md:text-sm text-gray-600 dark:text-gray-400 font-medium">
                      {stat.label}
                    </p>
                    <p className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white mt-1 md:mt-2">
                      {stat.value}
                    </p>
                  </div>
                  <Icon size={24} className="md:w-8 md:h-8 text-blue-500 opacity-50" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Management Quick Links */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 md:p-8">
          <h2 className="text-lg md:text-xl font-bold text-gray-900 dark:text-white mb-4 md:mb-6">
            Quick Management
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2 md:gap-4">
            <Link
              to="/admin/users"
              className="p-3 md:p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-blue-50 dark:hover:bg-gray-700 transition text-center"
            >
              <Users size={20} className="md:w-6 md:h-6 mx-auto text-blue-500 mb-2" />
              <p className="text-xs md:text-sm font-medium text-gray-900 dark:text-white">Manage Users</p>
            </Link>
            <Link
              to="/admin/drivers"
              className="p-3 md:p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-green-50 dark:hover:bg-gray-700 transition text-center"
            >
              <Car size={20} className="md:w-6 md:h-6 mx-auto text-green-500 mb-2" />
              <p className="text-xs md:text-sm font-medium text-gray-900 dark:text-white">Manage Drivers</p>
            </Link>
            <Link
              to="/admin/bookings"
              className="p-3 md:p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-purple-50 dark:hover:bg-gray-700 transition text-center"
            >
              <Calendar size={20} className="md:w-6 md:h-6 mx-auto text-purple-500 mb-2" />
              <p className="text-xs md:text-sm font-medium text-gray-900 dark:text-white">Ride Bookings</p>
            </Link>
            <Link
              to="/admin/tours"
              className="p-3 md:p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-amber-50 dark:hover:bg-gray-700 transition text-center"
            >
              <Package size={20} className="md:w-6 md:h-6 mx-auto text-amber-500 mb-2" />
              <p className="text-xs md:text-sm font-medium text-gray-900 dark:text-white">Tour Bookings</p>
            </Link>
            <Link
              to="/admin/packages"
              className="p-3 md:p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-cyan-50 dark:hover:bg-gray-700 transition text-center"
            >
              <Package size={20} className="md:w-6 md:h-6 mx-auto text-cyan-500 mb-2" />
              <p className="text-xs md:text-sm font-medium text-gray-900 dark:text-white">Packages</p>
            </Link>
            <Link
              to="/admin/analytics"
              className="p-3 md:p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-indigo-50 dark:hover:bg-gray-700 transition text-center"
            >
              <BarChart3 size={20} className="md:w-6 md:h-6 mx-auto text-indigo-500 mb-2" />
              <p className="text-xs md:text-sm font-medium text-gray-900 dark:text-white">Analytics</p>
            </Link>
          </div>
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow p-4 md:p-8 text-white">
            <h3 className="text-base md:text-lg font-bold mb-2">System Health</h3>
            <div className="space-y-2 mt-3 md:mt-4 text-sm md:text-base">
              <p className="flex justify-between">
                <span>Server Status</span>
                <span className="font-bold">✓ Online</span>
              </p>
              <p className="flex justify-between">
                <span>Database</span>
                <span className="font-bold">✓ Connected</span>
              </p>
              <p className="flex justify-between">
                <span>Last Updated</span>
                <span className="font-bold text-xs md:text-sm">{new Date().toLocaleString()}</span>
              </p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow p-4 md:p-8 text-white">
            <h3 className="text-base md:text-lg font-bold mb-2">Quick Stats</h3>
            <div className="space-y-2 mt-3 md:mt-4 text-sm md:text-base">
              <p className="flex justify-between">
                <span>Completion Rate</span>
                <span className="font-bold">
                  {analytics?.completionRate ? `${analytics.completionRate.toFixed(2)}%` : '0%'}
                </span>
              </p>
              <p className="flex justify-between">
                <span>Avg Booking Value</span>
                <span className="font-bold">₹{analytics?.averageBookingValue || 0}</span>
              </p>
              <p className="flex justify-between">
                <span>Pending Approvals</span>
                <span className="font-bold">{analytics?.pendingDrivers || 0}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default DashboardPage;
