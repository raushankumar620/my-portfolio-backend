import { useState, useEffect } from 'react';
import { Search, Trash2, CheckCircle, XCircle, Eye } from 'lucide-react';
import AdminLayout from './AdminLayout';
import { getAllDrivers, deleteDriver, updateDriverStatus } from '../../services/adminService';

const DriversPage = () => {
  const [drivers, setDrivers] = useState([]);
  const [filteredDrivers, setFilteredDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchDrivers = async (page = 1) => {
    setLoading(true);
    try {
      const response = await getAllDrivers({ page, limit: 10, status: statusFilter });
      setDrivers(response.data.drivers || []);
      setPagination(response.data.pagination || {});
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error fetching drivers:', error);
    }
    setLoading(false);
  };

  // Initial fetch and auto-refresh
  useEffect(() => {
    fetchDrivers(pagination.page);
    
    let intervalId;
    if (autoRefresh) {
      intervalId = setInterval(() => {
        fetchDrivers(pagination.page);
      }, 30000); // Refresh every 30 seconds (increased from 8 to prevent rate limiting)
    }
    
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [statusFilter, autoRefresh]);

  useEffect(() => {
    const filtered = drivers.filter(
      (driver) =>
        driver.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        driver.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        driver.phone?.includes(searchTerm) ||
        driver.licensePlate?.includes(searchTerm)
    );
    setFilteredDrivers(filtered);
  }, [searchTerm, drivers]);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this driver?')) {
      try {
        await deleteDriver(id);
        fetchDrivers(pagination.page);
      } catch (error) {
        console.error('Error deleting driver:', error);
      }
    }
  };

  const handleApprove = async (id) => {
    try {
      await updateDriverStatus(id, 'active');
      fetchDrivers(pagination.page);
    } catch (error) {
      console.error('Error approving driver:', error);
    }
  };

  const handleReject = async (id) => {
    try {
      await updateDriverStatus(id, 'rejected');
      fetchDrivers(pagination.page);
    } catch (error) {
      console.error('Error rejecting driver:', error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300';
      case 'pending':
        return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300';
      case 'rejected':
        return 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300';
      default:
        return 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6 px-2 sm:px-4 lg:px-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-0">
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Drivers Management</h1>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-1 break-words">
              Total Drivers: <span className="font-bold text-green-600">{pagination.total}</span>
              {lastUpdated && (
                <span className="ml-2 sm:ml-3 text-xs text-gray-500 block sm:inline">
                  (Updated: {lastUpdated.toLocaleTimeString()})
                </span>
              )}
            </p>
          </div>
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-lg transition whitespace-nowrap text-sm sm:text-base ${
              autoRefresh
                ? 'bg-green-500 hover:bg-green-600 text-white'
                : 'bg-gray-500 hover:bg-gray-600 text-white'
            }`}
            title={autoRefresh ? 'Auto-refresh ON' : 'Auto-refresh OFF'}
          >
            <span className="text-xs sm:text-sm font-medium">{autoRefresh ? '● Live' : '○ Off'}</span>
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-3 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 text-gray-400 flex-shrink-0" size={16} />
              <input
                type="text"
                placeholder="Search name, email, phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-3 sm:pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 sm:px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>

        {/* Drivers Table/Cards */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
          {loading ? (
            <div className="p-6 sm:p-8 text-center text-gray-500 text-sm sm:text-base">Loading drivers...</div>
          ) : filteredDrivers.length === 0 ? (
            <div className="p-6 sm:p-8 text-center text-gray-500 text-sm sm:text-base">No drivers found</div>
          ) : (
            <>
              {/* Table view for larger screens */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-100 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                    <tr>
                      <th className="px-6 py-4 text-left font-semibold text-gray-900 dark:text-white text-sm">
                        Name
                      </th>
                      <th className="px-6 py-4 text-left font-semibold text-gray-900 dark:text-white text-sm">
                        Email
                      </th>
                      <th className="px-6 py-4 text-left font-semibold text-gray-900 dark:text-white text-sm">
                        Phone
                      </th>
                      <th className="px-6 py-4 text-left font-semibold text-gray-900 dark:text-white text-sm">
                        Vehicle
                      </th>
                      <th className="px-6 py-4 text-left font-semibold text-gray-900 dark:text-white text-sm">
                        Status
                      </th>
                      <th className="px-6 py-4 text-center font-semibold text-gray-900 dark:text-white text-sm">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
                    {filteredDrivers.map((driver) => (
                      <tr
                        key={driver._id}
                        className="hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                      >
                        <td className="px-6 py-4 text-gray-900 dark:text-white font-medium text-sm">
                          {driver.name}
                        </td>
                        <td className="px-6 py-4 text-gray-600 dark:text-gray-400 text-sm">
                          {driver.email}
                        </td>
                        <td className="px-6 py-4 text-gray-600 dark:text-gray-400 text-sm">
                          {driver.phone}
                        </td>
                        <td className="px-6 py-4 text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                          {driver.vehicleModel} ({driver.licensePlate})
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(driver.status)}`}>
                            {driver.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex justify-center gap-2 flex-wrap">
                            <button
                              onClick={() => setSelectedDriver(driver)}
                              className="text-blue-500 hover:text-blue-700 transition p-1"
                              title="View Details"
                            >
                              <Eye size={18} />
                            </button>
                            {driver.status === 'pending' && (
                              <>
                                <button
                                  onClick={() => handleApprove(driver._id)}
                                  className="text-green-500 hover:text-green-700 transition p-1"
                                  title="Approve"
                                >
                                  <CheckCircle size={18} />
                                </button>
                                <button
                                  onClick={() => handleReject(driver._id)}
                                  className="text-red-500 hover:text-red-700 transition p-1"
                                  title="Reject"
                                >
                                  <XCircle size={18} />
                                </button>
                              </>
                            )}
                            <button
                              onClick={() => handleDelete(driver._id)}
                              className="text-red-500 hover:text-red-700 transition p-1"
                              title="Delete"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Card view for mobile screens */}
              <div className="lg:hidden space-y-3 p-3 sm:p-4">
                {filteredDrivers.map((driver) => (
                  <div
                    key={driver._id}
                    className="bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg p-4 space-y-3 hover:shadow-md transition"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                          {driver.name}
                        </h3>
                        <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                          {driver.email}
                        </p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold flex-shrink-0 ${getStatusColor(driver.status)}`}>
                        {driver.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">Phone</p>
                        <p className="text-gray-900 dark:text-white font-medium break-all">{driver.phone}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">Vehicle</p>
                        <p className="text-gray-900 dark:text-white font-medium truncate">{driver.licensePlate}</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-gray-500 dark:text-gray-400 text-xs mb-1">Model</p>
                      <p className="text-gray-900 dark:text-white font-medium text-xs">{driver.vehicleModel}</p>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-gray-200 dark:border-gray-600">
                      <button
                        onClick={() => setSelectedDriver(driver)}
                        className="flex-1 text-blue-500 hover:text-blue-700 transition py-2 px-2 rounded hover:bg-blue-50 dark:hover:bg-gray-600 flex items-center justify-center gap-1"
                        title="View Details"
                      >
                        <Eye size={16} />
                        <span className="text-xs">View</span>
                      </button>
                      {driver.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleApprove(driver._id)}
                            className="flex-1 text-green-500 hover:text-green-700 transition py-2 px-2 rounded hover:bg-green-50 dark:hover:bg-gray-600 flex items-center justify-center gap-1"
                            title="Approve"
                          >
                            <CheckCircle size={16} />
                            <span className="text-xs">Approve</span>
                          </button>
                          <button
                            onClick={() => handleReject(driver._id)}
                            className="flex-1 text-red-500 hover:text-red-700 transition py-2 px-2 rounded hover:bg-red-50 dark:hover:bg-gray-600 flex items-center justify-center gap-1"
                            title="Reject"
                          >
                            <XCircle size={16} />
                            <span className="text-xs">Reject</span>
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => handleDelete(driver._id)}
                        className="flex-1 text-red-500 hover:text-red-700 transition py-2 px-2 rounded hover:bg-red-50 dark:hover:bg-gray-600 flex items-center justify-center gap-1"
                        title="Delete"
                      >
                        <Trash2 size={16} />
                        <span className="text-xs">Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Driver Detail Modal */}
        {selectedDriver && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end sm:items-center justify-center p-0 sm:p-4 z-50">
            <div className="bg-white dark:bg-gray-800 rounded-t-lg sm:rounded-lg max-w-md w-full p-4 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto sm:max-h-none">
              <div className="flex items-center justify-between">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Driver Details</h2>
                <button
                  onClick={() => setSelectedDriver(null)}
                  className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 flex-shrink-0"
                >
                  ✕
                </button>
              </div>
              <div className="space-y-3 text-gray-700 dark:text-gray-300 text-xs sm:text-sm divide-y divide-gray-200 dark:divide-gray-700">
                <p className="pt-2">
                  <strong className="block text-gray-900 dark:text-white mb-1">Name</strong> 
                  {selectedDriver.name}
                </p>
                <p className="pt-2">
                  <strong className="block text-gray-900 dark:text-white mb-1">Email</strong> 
                  <span className="break-all">{selectedDriver.email}</span>
                </p>
                <p className="pt-2">
                  <strong className="block text-gray-900 dark:text-white mb-1">Phone</strong> 
                  {selectedDriver.phone}
                </p>
                <p className="pt-2">
                  <strong className="block text-gray-900 dark:text-white mb-1">License Number</strong> 
                  {selectedDriver.licenseNumber}
                </p>
                <p className="pt-2">
                  <strong className="block text-gray-900 dark:text-white mb-1">Vehicle Model</strong> 
                  {selectedDriver.vehicleModel}
                </p>
                <p className="pt-2">
                  <strong className="block text-gray-900 dark:text-white mb-1">License Plate</strong> 
                  {selectedDriver.licensePlate}
                </p>
                <p className="pt-2">
                  <strong className="block text-gray-900 dark:text-white mb-1">Status</strong> 
                  {selectedDriver.status}
                </p>
                <p className="pt-2 pb-0">
                  <strong className="block text-gray-900 dark:text-white mb-1">Joined</strong> 
                  {new Date(selectedDriver.createdAt).toLocaleString()}
                </p>
              </div>
              <button
                onClick={() => setSelectedDriver(null)}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition text-sm sm:text-base font-medium mt-4"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default DriversPage;
