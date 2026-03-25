import { useState, useEffect } from 'react';
import { Search, Trash2, Eye } from 'lucide-react';
import AdminLayout from './AdminLayout';
import { getAllRideBookings, deleteBooking, updateBookingStatus } from '../../services/adminService';

const BookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchBookings = async (page = 1) => {
    setLoading(true);
    try {
      const response = await getAllRideBookings({ page, limit: 10, status: statusFilter === 'all' ? undefined : statusFilter });
      console.log('Bookings response:', response);
      setBookings(response.data.bookings || []);
      setPagination(response.data.pagination || {});
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error fetching bookings:', error);
      alert('Error loading bookings: ' + error.message);
    }
    setLoading(false);
  };

  // Initial fetch and auto-refresh
  useEffect(() => {
    fetchBookings(pagination.page);
    
    let intervalId;
    if (autoRefresh) {
      intervalId = setInterval(() => {
        fetchBookings(pagination.page);
      }, 30000); // Refresh every 30 seconds (increased from 8 to prevent rate limiting)
    }
    
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [statusFilter, autoRefresh]);

  useEffect(() => {
    const filtered = bookings.filter(
      (booking) =>
        booking.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        booking.user?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        booking.bookingId?.includes(searchTerm)
    );
    setFilteredBookings(filtered);
  }, [searchTerm, bookings]);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this booking?')) {
      try {
        await deleteBooking(id);
        fetchBookings(pagination.page);
      } catch (error) {
        console.error('Error deleting booking:', error);
      }
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateBookingStatus(id, newStatus);
      fetchBookings(pagination.page);
    } catch (error) {
      console.error('Error updating booking status:', error);
    }
  };

  const getStatusColor = (status) => {
    const colorMap = {
      pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300',
      confirmed: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
      completed: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
      cancelled: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
    };
    return colorMap[status] || 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300';
  };

  return (
    <AdminLayout>
      <div className="space-y-4 sm:space-y-6 px-2 sm:px-4 lg:px-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-0">
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Ride Bookings</h1>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-1 break-words">
              Total: <span className="font-bold text-purple-600">{pagination.total}</span>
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
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-3 sm:p-6 space-y-3 sm:space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 text-gray-400 flex-shrink-0" size={16} />
              <input
                type="text"
                placeholder="Search booking ID, name, email..."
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
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Bookings Table */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
          {loading ? (
            <div className="p-6 sm:p-8 text-center text-gray-500 text-sm sm:text-base">Loading bookings...</div>
          ) : filteredBookings.length === 0 ? (
            <div className="p-6 sm:p-8 text-center text-gray-500 text-sm sm:text-base">No bookings found</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm">
                <thead className="bg-gray-100 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                  <tr>
                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold text-gray-900 dark:text-white">
                      Booking
                    </th>
                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold text-gray-900 dark:text-white hidden sm:table-cell">
                      User
                    </th>
                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold text-gray-900 dark:text-white hidden md:table-cell">
                      Route
                    </th>
                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold text-gray-900 dark:text-white">
                      Price
                    </th>
                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold text-gray-900 dark:text-white">
                      Status
                    </th>
                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-center font-semibold text-gray-900 dark:text-white">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
                  {filteredBookings.map((booking) => {
                    const userName = typeof booking.user === 'object' ? booking.user?.name : booking.user;
                    const userEmail = typeof booking.user === 'object' ? booking.user?.email : '';
                    const pickupLoc = typeof booking.pickupLocation === 'object' ? booking.pickupLocation?.address || 'Location' : booking.pickupLocation;
                    const dropoffLoc = typeof booking.dropLocation === 'object' ? booking.dropLocation?.address || 'Location' : booking.dropLocation;
                    
                    return (
                    <tr
                      key={booking._id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                    >
                      <td className="px-2 sm:px-4 py-2 sm:py-3 text-gray-900 dark:text-white font-medium">
                        <div className="space-y-1">
                          <div className="font-semibold text-xs sm:text-sm truncate">{booking.bookingId || 'N/A'}</div>
                          <div className="sm:hidden text-xs text-gray-600 dark:text-gray-400 truncate">{userName || 'N/A'}</div>
                        </div>
                      </td>
                      <td className="px-2 sm:px-4 py-2 sm:py-3 text-gray-600 dark:text-gray-400 hidden sm:table-cell">
                        <div className="space-y-0.5">
                          <div className="text-xs sm:text-sm truncate">{userName || 'N/A'}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-500 truncate">{userEmail || 'N/A'}</div>
                        </div>
                      </td>
                      <td className="px-2 sm:px-4 py-2 sm:py-3 text-gray-600 dark:text-gray-400 hidden md:table-cell">
                        <div className="space-y-0.5">
                          <div className="text-xs truncate" title="Pickup">📍 {pickupLoc || 'N/A'}</div>
                          <div className="text-xs truncate" title="Dropoff">📍 {dropoffLoc || 'N/A'}</div>
                        </div>
                      </td>
                      <td className="px-2 sm:px-4 py-2 sm:py-3 text-gray-900 dark:text-white font-semibold text-xs sm:text-sm">
                        ₹{booking.pricing?.totalFare || booking.totalPrice || 0}
                      </td>
                      <td className="px-2 sm:px-4 py-2 sm:py-3">
                        <select
                          value={booking.status}
                          onChange={(e) => handleStatusChange(booking._id, e.target.value)}
                          className={`px-2 py-1 rounded text-xs font-semibold border-0 cursor-pointer ${getStatusColor(booking.status)}`}
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="px-2 sm:px-4 py-2 sm:py-3 text-center">
                        <div className="flex justify-center gap-1 sm:gap-2">
                          <button
                            onClick={() => setSelectedBooking(booking)}
                            className="text-blue-500 hover:text-blue-700 transition p-1 hover:bg-blue-50 dark:hover:bg-gray-600 rounded"
                            title="View Details"
                          >
                            <Eye size={14} className="sm:w-4 sm:h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(booking._id)}
                            className="text-red-500 hover:text-red-700 transition p-1 hover:bg-red-50 dark:hover:bg-gray-600 rounded"
                            title="Delete"
                          >
                            <Trash2 size={14} className="sm:w-4 sm:h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Booking Detail Modal */}
        {selectedBooking && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end sm:items-center justify-center p-0 sm:p-4 z-50">
            <div className="bg-white dark:bg-gray-800 rounded-t-lg sm:rounded-lg max-w-2xl w-full p-4 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto sm:max-h-none">
              <div className="flex items-center justify-between">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                  Booking Details
                </h2>
                <button
                  onClick={() => setSelectedBooking(null)}
                  className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 flex-shrink-0"
                >
                  ✕
                </button>
              </div>
              <div className="space-y-3 text-gray-700 dark:text-gray-300 text-xs sm:text-sm divide-y divide-gray-200 dark:divide-gray-700">
                <p className="pt-2">
                  <strong className="block text-gray-900 dark:text-white mb-1">Booking ID</strong>
                  <span className="break-all">{selectedBooking.bookingId || 'N/A'}</span>
                </p>
                <p className="pt-3">
                  <strong className="block text-gray-900 dark:text-white mb-1">User</strong>
                  {typeof selectedBooking.user === 'object' ? selectedBooking.user?.name : selectedBooking.user}
                </p>
                <p className="pt-3">
                  <strong className="block text-gray-900 dark:text-white mb-1">Email</strong>
                  <span className="break-all">{typeof selectedBooking.user === 'object' ? selectedBooking.user?.email : 'N/A'}</span>
                </p>
                <p className="pt-3">
                  <strong className="block text-gray-900 dark:text-white mb-1">Phone</strong>
                  {typeof selectedBooking.user === 'object' ? selectedBooking.user?.phone : 'N/A'}
                </p>
                <p className="pt-3">
                  <strong className="block text-gray-900 dark:text-white mb-1">Pickup Location</strong>
                  {typeof selectedBooking.pickupLocation === 'object' ? selectedBooking.pickupLocation?.address || 'Location' : selectedBooking.pickupLocation || 'N/A'}
                </p>
                <p className="pt-3">
                  <strong className="block text-gray-900 dark:text-white mb-1">Dropoff Location</strong>
                  {typeof selectedBooking.dropLocation === 'object' ? selectedBooking.dropLocation?.address || 'Location' : selectedBooking.dropLocation || 'N/A'}
                </p>
                <div className="pt-3 grid grid-cols-2 gap-3">
                  <div>
                    <strong className="block text-gray-900 dark:text-white mb-1">Distance</strong>
                    {selectedBooking.distance || 0} km
                  </div>
                  <div>
                    <strong className="block text-gray-900 dark:text-white mb-1">Duration</strong>
                    {selectedBooking.duration || 0} min
                  </div>
                </div>
                <div className="pt-3 grid grid-cols-2 gap-3">
                  <div>
                    <strong className="block text-gray-900 dark:text-white mb-1">Base Price</strong>
                    ₹{selectedBooking.pricing?.baseFare || selectedBooking.basePrice || 0}
                  </div>
                  <div>
                    <strong className="block text-gray-900 dark:text-white mb-1">Total Price</strong>
                    ₹{selectedBooking.pricing?.totalFare || selectedBooking.totalPrice || 0}
                  </div>
                </div>
                <div className="pt-3 grid grid-cols-2 gap-3">
                  <div>
                    <strong className="block text-gray-900 dark:text-white mb-1">Status</strong>
                    {selectedBooking.status || 'N/A'}
                  </div>
                  <div>
                    <strong className="block text-gray-900 dark:text-white mb-1">Ride Type</strong>
                    {selectedBooking.cabType || selectedBooking.rideType || 'N/A'}
                  </div>
                </div>
                <p className="pt-3 pb-0">
                  <strong className="block text-gray-900 dark:text-white mb-1">Booked At</strong>
                  {selectedBooking.createdAt ? new Date(selectedBooking.createdAt).toLocaleString() : 'N/A'}
                </p>
              </div>
              <button
                onClick={() => setSelectedBooking(null)}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition text-sm sm:text-base font-medium mt-4"
              >
                Close
              </button>
            </div>
          </div>
        )}

        {/* Pagination */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-0">
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
            Total: {pagination.total} bookings
          </p>
          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2">
            <button
              disabled={pagination.page === 1}
              onClick={() => fetchBookings(pagination.page - 1)}
              className="px-3 sm:px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg disabled:opacity-50 text-sm"
            >
              Previous
            </button>
            <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 min-w-fit">
              Page {pagination.page} of {pagination.pages}
            </span>
            <button
              disabled={pagination.page === pagination.pages}
              onClick={() => fetchBookings(pagination.page + 1)}
              className="px-3 sm:px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg disabled:opacity-50 text-sm"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default BookingsPage;
