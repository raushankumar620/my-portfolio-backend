import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import UserLayout from './UserLayout.jsx';
import * as bookingService from '../../services/bookingService.js';
import * as packageService from '../../services/packageService.js';
import { Calendar, MapPin, Clock, DollarSign, Phone, MapPinIcon, CheckCircle, XCircle, AlertCircle, Eye, Download } from 'lucide-react';

export default function UserBookings() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [filter, setFilter] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const hasLoadedRef = useRef(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [authLoading, isAuthenticated, navigate]);

  // Handle success message from tour booking redirect
  useEffect(() => {
    if (location.state?.bookingConfirmed && location.state?.message) {
      setSuccessMessage(location.state.message);
      // Clear the location state after showing message
      window.history.replaceState({}, document.title);
      // Hide the message after 5 seconds
      const timer = setTimeout(() => setSuccessMessage(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [location.state]);

  useEffect(() => {
    let isMounted = true;

    const loadBookings = async () => {
      if (!isMounted) return;
      setLoading(true);
      setError('');
      try {
        // Load ride bookings with proper error handling
        const rideRes = await bookingService.getMyBookings?.();
        let rideArray = [];
        if (rideRes?.success) {
          const data = rideRes.data || [];
          rideArray = Array.isArray(data) ? data : (Array.isArray(data?.bookings) ? data.bookings : []);
        }
        const rideBookings = rideArray.map(b => ({
          ...b,
          type: 'ride'
        }));

        // Load tour bookings with proper error handling
        const tourRes = await packageService.getMyTourBookings?.();
        let tourArray = [];
        if (tourRes?.success) {
          const data = tourRes.data || [];
          tourArray = Array.isArray(data) ? data : (Array.isArray(data?.data) ? data.data : []);
        }
        const tourBookings = tourArray.map(b => ({
          ...b,
          type: 'tour'
        }));

        if (isMounted) {
          // Combine and sort by date (newest first)
          const allBookings = [...rideBookings, ...tourBookings]
            .sort((a, b) => new Date(b.createdAt || b.scheduledDate) - new Date(a.createdAt || a.scheduledDate));
          setBookings(allBookings);
        }
      } catch (err) {
        if (isMounted) {
          setError('Failed to load bookings. Please try again.');
          console.error(err);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    if (isAuthenticated && !hasLoadedRef.current) {
      hasLoadedRef.current = true;
      loadBookings();
    }

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated]);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'confirmed':
      case 'completed':
        return 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200';
      case 'cancelled':
        return 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200';
      case 'pending':
        return 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200';
      default:
        return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'confirmed':
      case 'completed':
        return <CheckCircle size={16} />;
      case 'cancelled':
        return <XCircle size={16} />;
      case 'pending':
        return <AlertCircle size={16} />;
      default:
        return null;
    }
  };

  const bookingsArray = Array.isArray(bookings) ? bookings : [];
  const filteredBookings = filter === 'all' 
    ? bookingsArray
    : bookingsArray.filter(b => b.status?.toLowerCase() === filter.toLowerCase());

  if (authLoading || loading) {
    return (
      <UserLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-300">Loading bookings...</p>
          </div>
        </div>
      </UserLayout>
    );
  }

  return (
    <UserLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">My Bookings</h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">View and manage your ride bookings</p>
        </div>

        {/* Messages */}
        {successMessage && (
          <div className="mb-6 p-4 bg-green-100 dark:bg-green-900 border border-green-400 dark:border-green-700 text-green-700 dark:text-green-200 rounded-lg text-sm sm:text-base">
            {successMessage}
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-200 rounded-lg text-sm sm:text-base">
            {error}
          </div>
        )}

        {/* Filter Tabs */}
        <div className="mb-6 flex gap-2 flex-wrap">
          {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-3 sm:px-4 py-2 rounded-lg font-medium transition capitalize text-sm sm:text-base ${
                filter === status
                  ? 'bg-green-500 text-white'
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-300 dark:border-gray-600'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Bookings List */}
        {(Array.isArray(bookings) ? bookings : []).length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg">
            <Calendar size={40} className="mx-auto mb-4 text-gray-400 sm:w-12 sm:h-12" />
            <p className="text-gray-600 dark:text-gray-400 text-base sm:text-lg mb-2">No bookings found</p>
            <p className="text-sm sm:text-base text-gray-500 dark:text-gray-500">Try changing your filter or book your first ride or tour</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:gap-6">
            {filteredBookings.map((booking) => {
              const isTour = booking.type === 'tour';
              const borderColor = isTour ? 'border-purple-500' : 'border-green-500';
              
              return (
                <div
                  key={booking._id}
                  className={`bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 sm:p-6 hover:shadow-lg transition border-l-4 ${borderColor}`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 sm:gap-0 mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`px-2 py-1 text-xs font-semibold rounded ${isTour ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300' : 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'}`}>
                          {isTour ? 'TOUR' : 'RIDE'}
                        </span>
                      </div>
                      <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mb-2">
                        {isTour ? (booking.tourName || booking.packageName || 'Tour Booking') : `Booking #${booking._id?.slice(-6).toUpperCase()}`}
                      </h3>
                      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs sm:text-sm font-semibold ${getStatusColor(booking.status)}`}>
                        {getStatusIcon(booking.status)}
                        {booking.status}
                      </div>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-xl sm:text-2xl font-bold text-green-600 dark:text-green-400">
                        ₹{booking.estimatedFare || booking.totalAmount || '0'}
                      </p>
                      <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                        {booking.scheduledDate ? new Date(booking.scheduledDate).toLocaleDateString() : (booking.createdAt ? new Date(booking.createdAt).toLocaleDateString() : 'N/A')}
                      </p>
                    </div>
                  </div>

                  {/* Booking Details */}
                  {isTour ? (
                    // Tour Booking Details
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-4">
                      <div className="flex gap-3">
                        <MapPin size={18} className="text-purple-500 flex-shrink-0 mt-1 sm:w-5 sm:h-5" />
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">Pickup Location</p>
                          <p className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base break-words">{booking.pickupLocation || 'N/A'}</p>
                        </div>
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mb-1">Pickup Time</p>
                        <p className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base">{booking.scheduledTime || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mb-1">Car Type</p>
                        <p className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base">{booking.carType || 'Standard'}</p>
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mb-1">Passengers</p>
                        <p className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base">{booking.passengers || '1'}</p>
                      </div>
                    </div>
                  ) : (
                    // Ride Booking Details
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-4">
                      <div className="flex gap-3">
                        <MapPin size={18} className="text-green-500 flex-shrink-0 mt-1 sm:w-5 sm:h-5" />
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">Pickup</p>
                          <p className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base break-words">{booking.pickupLocation || 'N/A'}</p>
                          {booking.pickupTime && (
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              {new Date(booking.pickupTime).toLocaleString()}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <MapPinIcon size={18} className="text-red-500 flex-shrink-0 mt-1 sm:w-5 sm:h-5" />
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">Dropoff</p>
                          <p className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base break-words">{booking.dropoffLocation || 'N/A'}</p>
                          {booking.dropoffTime && (
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              {new Date(booking.dropoffTime).toLocaleString()}
                            </p>
                          )}
                        </div>
                      </div>

                      <div>
                        <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mb-1">Vehicle Type</p>
                        <p className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base">{booking.rideType || 'Standard'}</p>
                      </div>

                      <div>
                        <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mb-1">Distance</p>
                        <p className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base">{booking.distance || '0'} km</p>
                      </div>
                    </div>
                  )}

                  {/* Driver Info (if assigned) */}
                  {booking.driver && !isTour && (
                    <div className="mb-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mb-2">Assigned Driver</p>
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base">{booking.driver.name}</p>
                          <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                            <Phone size={14} className="sm:w-4 sm:h-4" />
                            {booking.driver.phone}
                          </div>
                        </div>
                        <div className="text-left sm:text-right">
                          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">Vehicle</p>
                          <p className="font-semibold text-gray-900 dark:text-white text-sm">{booking.driver.vehicleNumber}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <button
                      onClick={() => setSelectedBooking(booking)}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition font-medium text-sm sm:text-base"
                    >
                      <Eye size={16} className="sm:w-4 sm:h-4" />
                      View Details
                    </button>
                  {booking.status?.toLowerCase() !== 'cancelled' && (
                    <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-900 dark:text-white rounded-lg transition font-medium text-sm sm:text-base">
                      <Download size={16} className="sm:w-4 sm:h-4" />
                      Invoice
                    </button>
                  )}
                </div>
              </div>
            );
            })}
          </div>
        )}

        {/* Details Modal */}
        {selectedBooking && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-4 sm:p-6 max-h-[90vh] overflow-y-auto">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Booking Details
              </h2>
              <div className="space-y-4 mb-6">
                {/* Booking ID */}
                <div>
                  <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">Booking ID</p>
                  <p className="font-semibold text-gray-900 dark:text-white text-sm break-all">{selectedBooking._id}</p>
                </div>
                {/* Status */}
                <div>
                  <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mb-1">Status</p>
                  <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs sm:text-sm font-semibold ${getStatusColor(selectedBooking.status)}`}>
                    {getStatusIcon(selectedBooking.status)}
                    {selectedBooking.status}
                  </div>
                </div>
                {/* All other details */}
                {Object.entries(selectedBooking).map(([key, value]) => {
                  if (key === '_id' || key === 'status' || key === 'driver' || !value) return null;
                  return (
                    <div key={key}>
                      <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 capitalize">{key.replace(/([A-Z])/g, ' $1')}</p>
                      <p className="font-semibold text-gray-900 dark:text-white text-sm break-words">
                        {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                      </p>
                    </div>
                  );
                })}
              </div>
              <button
                onClick={() => setSelectedBooking(null)}
                className="w-full px-4 py-2 bg-gray-300 dark:bg-gray-700 hover:bg-gray-400 dark:hover:bg-gray-600 text-gray-900 dark:text-white rounded-lg transition font-medium text-sm sm:text-base"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </UserLayout>
  );
}
