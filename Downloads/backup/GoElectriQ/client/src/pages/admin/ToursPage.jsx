import { useState, useEffect } from 'react';
import { Search, Eye } from 'lucide-react';
import AdminLayout from './AdminLayout';
import { getAllTourBookings } from '../../services/adminService';

const ToursPage = () => {
  const [tours, setTours] = useState([]);
  const [filteredTours, setFilteredTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // Show all tour bookings by default
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [selectedTour, setSelectedTour] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [error, setError] = useState(null);

  const fetchTours = async (page = 1) => {
    setLoading(true);
    setError(null);
    try {
      console.log('🔄 Fetching tours - Page:', page, 'Status:', statusFilter);
      const response = await getAllTourBookings({ page, limit: 10, status: statusFilter === 'all' ? undefined : statusFilter });
      
      console.log('✅ API Response:', response);
      console.log('📊 Tour Bookings Data:', response.data?.tourBookings);
      console.log('� Payment Sample:', response.data?.tourBookings?.[0]?.pricing);
      console.log('📍 Paid Amount Sample:', response.data?.tourBookings?.[0]?.pricing?.paidAmount, 'Total:', response.data?.tourBookings?.[0]?.pricing?.totalAmount);
      console.log('�📑 Pagination:', response.data?.pagination);
      
      const tourData = response.data?.tourBookings || [];
      console.log(`📈 Total tours received: ${tourData.length}`);
      
      if (tourData.length === 0) {
        console.warn('⚠️ No tours data received');
      }
      
      setTours(tourData);
      setPagination(response.data?.pagination || { page: 1, pages: 1, total: 0 });
      setLastUpdated(new Date());
      console.log('✔️ Data updated successfully');
    } catch (error) {
      console.error('❌ Error fetching tours:', error);
      console.error('📋 Error details:', error.response?.data || error.message);
      setError(error.message || 'Failed to load tours');
      setTours([]);
    }
    setLoading(false);
  };

  // Initial fetch and auto-refresh
  useEffect(() => {
    console.log('Fetching tours with status filter:', statusFilter);
    fetchTours(1); // Always fetch from page 1
    
    let intervalId;
    if (autoRefresh) {
      intervalId = setInterval(() => {
        console.log('Auto-refreshing tours...');
        fetchTours(1); // Refresh from page 1
      }, 5000); // Refresh every 5 seconds for real-time updates
    }
    
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [statusFilter, autoRefresh]);

  useEffect(() => {
    const filtered = tours.filter(
      (tour) =>
        (statusFilter === 'all' || tour.status === statusFilter) &&
        (tour.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tour.user?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tour.user?.phone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tour.tourName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tour.destination?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tour.location?.toLowerCase().includes(searchTerm.toLowerCase()))
    );
    setFilteredTours(filtered);
  }, [searchTerm, tours, statusFilter]);



  // Helper function to safely get tour data
  const getTourName = (tour) => tour.package?.title || tour.tourName || 'N/A';
  const getTourLocation = (tour) => tour.package?.location || tour.destination || tour.location || 'N/A';
  const getTotalPrice = (tour) => {
    const price = tour.pricing?.totalAmount || tour.totalPrice || tour.amount || 0;
    console.log(`💰 getTotalPrice for ${tour.package?.title}: pricing.totalAmount=${tour.pricing?.totalAmount}, totalPrice=${tour.totalPrice}, amount=${tour.amount}, result=${price}`);
    return price;
  };
  const getPaidAmount = (tour) => {
    const paid = tour.pricing?.paidAmount || tour.paidAmount || tour.amountPaid || 0;
    console.log(`✓ getPaidAmount for ${tour.package?.title}: pricing.paidAmount=${tour.pricing?.paidAmount}, paidAmount=${tour.paidAmount}, amountPaid=${tour.amountPaid}, result=${paid}`);
    return paid;
  };
  const getParticipants = (tour) => tour.passengers || tour.numberOfParticipants || 0;

  return (
    <AdminLayout>
      <div className="space-y-4 sm:space-y-6 px-2 sm:px-4 lg:px-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Tour Bookings</h1>
              <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-3 py-1 rounded-full text-sm font-bold">REAL-TIME</span>
            </div>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-2">
              Total: <span className="font-bold text-green-600">{pagination.total}</span> tour bookings
              {lastUpdated && <span className="ml-3 text-xs text-gray-500">(Updated: {lastUpdated.toLocaleTimeString()})</span>}
            </p>
          </div>
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${autoRefresh ? 'bg-green-500 text-white' : 'bg-gray-500 text-white'}`}
          >
            {autoRefresh ? '● Live' : '○ Off'}
          </button>
        </div>

        {/* Search */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
          {error && (
            <div className="mb-4 bg-red-100 border border-red-400 text-red-700 dark:bg-red-900 px-4 py-3 rounded">
              {error}
              <button onClick={() => setError(null)} className="float-right font-bold">×</button>
            </div>
          )}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search by tour name, user name, phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white font-semibold"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
          {loading && tours.length === 0 ? (
            <div className="p-8 text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
              <p className="text-gray-500">Loading tour bookings...</p>
            </div>
          ) : filteredTours.filter(t => statusFilter === 'all' || t.status === statusFilter).length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              {tours.length === 0 ? 'No tour bookings found' : 'No results matching your search'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-100 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-gray-900 dark:text-white">Tour Name</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-900 dark:text-white">Date</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-900 dark:text-white">Name</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-900 dark:text-white">Phone</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-900 dark:text-white">Location</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-900 dark:text-white">Payment</th>
                    <th className="px-4 py-3 text-center font-semibold text-gray-900 dark:text-white">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
                  {filteredTours.filter(t => statusFilter === 'all' || t.status === statusFilter).map((tour) => (
                    <tr key={tour._id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="px-4 py-3 text-gray-900 dark:text-white font-medium">{getTourName(tour)}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                        {tour?.scheduledDate ? new Date(tour.scheduledDate).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{tour?.user?.name || 'N/A'}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{tour?.user?.phone || 'N/A'}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{getTourLocation(tour)}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col gap-1">
                          <span className="text-blue-600 dark:text-blue-400 font-bold">₹{getPaidAmount(tour)}/₹{getTotalPrice(tour)}</span>
                          <span className={`text-xs px-2 py-1 rounded w-fit font-semibold ${getPaidAmount(tour) === getTotalPrice(tour) ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' : 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300'}`}>
                            {getPaidAmount(tour) === getTotalPrice(tour) ? '✓ Full Paid' : `${Math.round((getPaidAmount(tour) / getTotalPrice(tour)) * 100)}% Paid`}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => setSelectedTour(tour)}
                          className="text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 inline-flex items-center gap-1"
                        >
                          <Eye size={18} />
                          <span className="text-xs font-medium">View</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        <div className="flex justify-between items-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Total: {filteredTours.filter(t => statusFilter === 'all' || t.status === statusFilter).length} bookings
          </p>
          <div className="flex gap-2">
            <button
              disabled={pagination.page === 1}
              onClick={() => fetchTours(pagination.page - 1)}
              className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded disabled:opacity-50 text-sm"
            >
              Previous
            </button>
            <span className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400">
              Page {pagination.page} of {pagination.pages}
            </span>
            <button
              disabled={pagination.page === pagination.pages}
              onClick={() => fetchTours(pagination.page + 1)}
              className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded disabled:opacity-50 text-sm"
            >
              Next
            </button>
          </div>
        </div>

        {/* Detail Modal */}
        {selectedTour && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Tour Details</h2>
                <button onClick={() => setSelectedTour(null)} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 text-2xl">×</button>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600 dark:text-gray-400 font-semibold">Tour Name</p>
                  <p className="text-gray-900 dark:text-white">{getTourName(selectedTour)}</p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400 font-semibold">Category</p>
                  <p className="text-gray-900 dark:text-white">{selectedTour.package?.tourCategory || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400 font-semibold">User Name</p>
                  <p className="text-gray-900 dark:text-white">{selectedTour.user?.name || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400 font-semibold">Phone</p>
                  <p className="text-gray-900 dark:text-white">{selectedTour.user?.phone || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400 font-semibold">Email</p>
                  <p className="text-gray-900 dark:text-white truncate">{selectedTour.user?.email || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400 font-semibold">Location</p>
                  <p className="text-gray-900 dark:text-white">{getTourLocation(selectedTour)}</p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400 font-semibold">Scheduled Date</p>
                  <p className="text-gray-900 dark:text-white">{selectedTour.scheduledDate ? new Date(selectedTour.scheduledDate).toLocaleDateString() : 'N/A'}</p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400 font-semibold">Scheduled Time</p>
                  <p className="text-gray-900 dark:text-white">{selectedTour.scheduledTime || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400 font-semibold">Participants</p>
                  <p className="text-gray-900 dark:text-white">{getParticipants(selectedTour)}</p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400 font-semibold">Car Type</p>
                  <p className="text-gray-900 dark:text-white">{selectedTour.carType?.toUpperCase() || 'N/A'}</p>
                </div>
              </div>

              <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-3">
                <h3 className="font-semibold text-gray-900 dark:text-white">Payment Information</h3>
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded border border-blue-200 dark:border-blue-700">
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">Trip Total Amount</p>
                  <p className="text-blue-700 dark:text-blue-300 font-bold text-2xl">₹{getTotalPrice(selectedTour)}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded border border-green-200 dark:border-green-700">
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">✓ Amount Paid</p>
                    <p className="text-green-600 dark:text-green-400 font-bold text-xl">₹{getPaidAmount(selectedTour)}</p>
                  </div>
                  <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded border border-red-200 dark:border-red-700">
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">⏳ Amount Pending</p>
                    <p className="text-red-600 dark:text-red-400 font-bold text-xl">₹{Math.max(0, getTotalPrice(selectedTour) - getPaidAmount(selectedTour))}</p>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setSelectedTour(null)}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition"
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

export default ToursPage;
