import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import UserLayout from './UserLayout.jsx';
import * as userService from '../../services/userService.js';
import * as bookingService from '../../services/bookingService.js';
import * as paymentService from '../../services/ridePaymentService.js';
import * as packageService from '../../services/packageService.js';
import { User, CreditCard, MapPin, Calendar, Phone, Mail, Eye, EyeOff, Edit2, LogOut, ChevronRight, ArrowRight } from 'lucide-react';

export default function UserDashboard() {
  const { user: authUser, isAuthenticated, loading: authLoading, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState('account');
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showFullAddress, setShowFullAddress] = useState(false);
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
    let timeoutId;

    const loadUserData = async () => {
      if (!isMounted) return;
      setLoading(true);
      setError('');
      try {
        // Load user profile
        const profileRes = await userService.getProfile();
        if (isMounted && profileRes.success) {
          setUser(profileRes.data);
        }

        // Load ride bookings with proper error handling
        const bookingsRes = await bookingService.getMyBookings?.();
        let bookingsArray = [];
        if (bookingsRes?.success) {
          // Handle both direct array and pagination object format
          const data = bookingsRes.data || [];
          bookingsArray = Array.isArray(data) ? data : (Array.isArray(data?.bookings) ? data.bookings : []);
        }
        const rideBookings = bookingsArray.map(b => ({
          ...b,
          type: 'ride'
        }));

        // Load tour bookings with proper error handling
        const tourBookingsRes = await packageService.getMyTourBookings?.();
        let tourBookingsArray = [];
        if (tourBookingsRes?.success) {
          // Handle both direct array and pagination object format
          const data = tourBookingsRes.data || [];
          tourBookingsArray = Array.isArray(data) ? data : (Array.isArray(data?.data) ? data.data : []);
        }
        const tourBookings = tourBookingsArray.map(b => ({
          ...b,
          type: 'tour'
        }));

        if (isMounted) {
          // Combine and sort by date (newest first)
          const allBookings = [...rideBookings, ...tourBookings]
            .sort((a, b) => new Date(b.createdAt || b.scheduledDate) - new Date(a.createdAt || a.scheduledDate));
          setBookings(allBookings);
        }

        // Load payment history
        const paymentsRes = await paymentService.getPaymentHistory?.();
        if (isMounted && paymentsRes?.success) {
          const paymentData = paymentsRes.data || [];
          setPayments(Array.isArray(paymentData) ? paymentData : (Array.isArray(paymentData?.payments) ? paymentData.payments : []));
        }
      } catch (err) {
        if (isMounted) {
          setError('Failed to load dashboard data. Please try again.');
          console.error(err);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    // Only load data once per component mount
    if (isAuthenticated && !hasLoadedRef.current) {
      hasLoadedRef.current = true;
      // Use setTimeout to defer the API call and allow React Strict Mode cleanup to complete
      timeoutId = setTimeout(() => {
        if (isMounted) {
          loadUserData();
        }
      }, 0);
    }

    return () => {
      isMounted = false;
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [isAuthenticated]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-4">Please log in to view your dashboard</p>
          <Link to="/login" className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <UserLayout>
      <div className="space-y-6 sm:space-y-8">
        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 p-3 sm:p-4 rounded-lg mb-4 sm:mb-6 text-sm sm:text-base">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-800 dark:text-green-200 p-3 sm:p-4 rounded-lg mb-4 sm:mb-6 text-sm sm:text-base">
            {successMessage}
          </div>
        )}

        {/* Quick Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 sm:p-6">
            <p className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400">Total Rides</p>
            <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mt-2">{user?.totalRides || 0}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 sm:p-6">
            <p className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400">Total Spent</p>
            <p className="text-2xl sm:text-3xl font-bold text-green-600 mt-2">₹{(user?.totalSpent || 0).toFixed(2)}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 sm:p-6">
            <p className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400">Pending Bookings</p>
            <p className="text-2xl sm:text-3xl font-bold text-blue-600 mt-2">{Array.isArray(bookings) ? bookings.filter(b => b.status === 'pending').length : 0}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 sm:p-6">
            <p className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400">Account Status</p>
            <p className="text-lg sm:text-lg font-bold text-green-600 mt-2 flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full"></span>
              Active
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md mb-6 sm:mb-8 overflow-hidden">
          <div className="flex border-b border-gray-200 dark:border-gray-700 flex-wrap sm:flex-nowrap">
            <button
              onClick={() => setActiveTab('account')}
              className={`flex-1 py-3 sm:py-4 px-3 sm:px-6 font-semibold transition text-center text-xs sm:text-base ${
                activeTab === 'account'
                  ? 'text-green-600 dark:text-green-400 border-b-2 border-green-600'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300'
              }`}
            >
              <User className="inline mr-1 sm:mr-2" size={16} />
              <span className="hidden sm:inline">Account Details</span>
              <span className="sm:hidden">Account</span>
            </button>
            <button
              onClick={() => setActiveTab('rides')}
              className={`flex-1 py-3 sm:py-4 px-3 sm:px-6 font-semibold transition text-center text-xs sm:text-base ${
                activeTab === 'rides'
                  ? 'text-green-600 dark:text-green-400 border-b-2 border-green-600'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300'
              }`}
            >
              <MapPin className="inline mr-1 sm:mr-2" size={16} />
              <span className="hidden sm:inline">Ride History</span>
              <span className="sm:hidden">Rides</span>
            </button>
            <button
              onClick={() => setActiveTab('payments')}
              className={`flex-1 py-3 sm:py-4 px-3 sm:px-6 font-semibold transition text-center text-xs sm:text-base ${
                activeTab === 'payments'
                  ? 'text-green-600 dark:text-green-400 border-b-2 border-green-600'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300'
              }`}
            >
              <CreditCard className="inline mr-1 sm:mr-2" size={16} />
              <span className="hidden sm:inline">Payment History</span>
              <span className="sm:hidden">Payments</span>
            </button>
          </div>
        </div>

        {/* Account Details Tab */}
        {activeTab === 'account' && <AccountDetailsTab user={user} />}

        {/* Ride History Tab */}
        {activeTab === 'rides' && <RideHistoryTab bookings={bookings} />}

        {/* Payment History Tab */}
        {activeTab === 'payments' && <PaymentHistoryTab payments={payments} />}
      </div>
    </UserLayout>
  );
}

// Account Details Component
function AccountDetailsTab({ user }) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await userService.updateProfile(formData);
      if (res.success) {
        setMessage('Profile updated successfully');
        setIsEditing(false);
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (err) {
      setMessage('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : 'N/A';

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      {/* Profile Card */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Personal Information</h2>

        {message && (
          <div className="bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-200 p-3 rounded-lg mb-4">
            {message}
          </div>
        )}

        <div className="space-y-6">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Full Name</label>
            {isEditing ? (
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            ) : (
              <p className="text-gray-900 dark:text-gray-100 font-semibold text-lg">{user?.name || 'N/A'}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
              <Mail size={18} />
              Email Address
            </label>
            {isEditing ? (
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            ) : (
              <p className="text-gray-900 dark:text-gray-100 text-lg">{user?.email || 'N/A'}</p>
            )}
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
              <Phone size={18} />
              Phone Number
            </label>
            {isEditing ? (
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            ) : (
              <p className="text-gray-900 dark:text-gray-100 text-lg">{user?.phone || 'N/A'}</p>
            )}
          </div>

          {/* Member Since */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
              <Calendar size={18} />
              Member Since
            </label>
            <p className="text-gray-900 dark:text-gray-100 text-lg">{memberSince}</p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 pt-4">
            {isEditing ? (
              <>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white py-2 rounded-lg font-semibold transition"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  onClick={() => {
                    setIsEditing(false);
                    setFormData({
                      name: user?.name || '',
                      email: user?.email || '',
                      phone: user?.phone || '',
                    });
                  }}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 dark:bg-gray-600 dark:hover:bg-gray-700 text-gray-900 dark:text-white py-2 rounded-lg font-semibold transition"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg font-semibold transition flex items-center justify-center gap-2"
              >
                <Edit2 size={18} />
                Edit Profile
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Account Stats */}
      <div className="space-y-6">
        {/* Status Card */}
        <div className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-semibold mb-2">Account Status</h3>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-3 h-3 bg-green-300 rounded-full animate-pulse"></div>
            <span className="text-lg font-bold">Active</span>
          </div>
          <p className="text-green-100 text-sm">Your account is verified and in good standing</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
            <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">Total Rides</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">{user?.totalRides || 0}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
            <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">Total Spent</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">₹{(user?.totalSpent || 0).toFixed(2)}</p>
          </div>
        </div>

        {/* Account Security */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Security</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-gray-200 dark:border-gray-700">
              <span className="text-gray-700 dark:text-gray-300">Email Verified</span>
              <span className="text-green-500 font-semibold">✓ Verified</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-gray-700 dark:text-gray-300">Phone Verified</span>
              <span className={user?.phoneVerified ? 'text-green-500 font-semibold' : 'text-yellow-500 font-semibold'}>
                {user?.phoneVerified ? '✓ Verified' : 'Pending'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Ride History Component
function RideHistoryTab({ bookings }) {
  const [filterStatus, setFilterStatus] = useState('all');

  // Ensure bookings is always an array
  const bookingsArray = Array.isArray(bookings) ? bookings : [];
  
  const filteredBookings = filterStatus === 'all' 
    ? bookingsArray 
    : bookingsArray.filter(b => (b.status || '').toLowerCase() === filterStatus.toLowerCase());

  if (bookingsArray.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-12 text-center">
        <MapPin size={48} className="text-gray-400 mx-auto mb-4" />
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">No Bookings Yet</h3>
        <p className="text-gray-600 dark:text-gray-400 mb-6">You haven't made any ride or tour bookings yet. Start your first journey today!</p>
        <div className="flex gap-4 justify-center">
          <Link to="/cityride" className="inline-block bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg font-semibold">
            Book a Ride
          </Link>
          <Link to="/tours" className="inline-block bg-purple-500 hover:bg-purple-600 text-white px-6 py-2 rounded-lg font-semibold">
            Book a Tour
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filter */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 flex gap-2 overflow-x-auto">
        {['all', 'completed', 'ongoing', 'confirmed', 'cancelled'].map(status => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap transition ${
              filterStatus === status
                ? 'bg-green-500 text-white'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>

      {/* Rides List */}
      <div className="space-y-4">
        {filteredBookings.map(ride => (
          <RideCard key={ride._id} ride={ride} />
        ))}
      </div>
    </div>
  );
}

// Individual Ride Card (handles both rides and tours)
function RideCard({ ride }) {
  const isTour = ride.type === 'tour';
  
  const statusColor = {
    completed: 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300',
    ongoing: 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300',
    cancelled: 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300',
    confirmed: 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300',
  };

  const bookingDate = ride?.scheduledDate || ride?.createdAt;
  const displayDate = bookingDate
    ? new Date(bookingDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : 'N/A';

  const displayTime = ride?.scheduledTime 
    ? ride.scheduledTime 
    : (bookingDate ? new Date(bookingDate).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : 'N/A');

  if (isTour) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 border-l-4 border-purple-500">
        <div className="flex justify-between items-start mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-1 text-xs font-semibold bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded">TOUR</span>
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
              {ride.tourName || ride.packageName || 'Tour Booking'}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
              {displayDate} at {displayTime}
            </p>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${statusColor[ride.status?.toLowerCase()] || 'bg-gray-100 dark:bg-gray-700'}`}>
            {ride.status || 'Pending'}
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-gray-600 dark:text-gray-400 text-sm">Pickup Location</p>
            <p className="text-sm font-semibold text-gray-900 dark:text-white">{ride.pickupLocation || 'N/A'}</p>
          </div>
          <div>
            <p className="text-gray-600 dark:text-gray-400 text-sm">Car Type</p>
            <p className="text-sm font-semibold text-gray-900 dark:text-white">{ride.carType || 'Standard'}</p>
          </div>
          <div>
            <p className="text-gray-600 dark:text-gray-400 text-sm">Passengers</p>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">{ride.passengers || 1}</p>
          </div>
          <div>
            <p className="text-gray-600 dark:text-gray-400 text-sm">Total Amount</p>
            <p className="text-lg font-semibold text-green-600">₹{ride.totalAmount || ride.amount || '0'}</p>
          </div>
        </div>

        {ride.notes && (
          <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-700 rounded text-gray-700 dark:text-gray-300 text-sm">
            <p className="font-semibold mb-1">Notes:</p>
            <p>{ride.notes}</p>
          </div>
        )}
      </div>
    );
  }

  // Regular Ride Card
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 border-l-4 border-green-500">
      <div className="flex justify-between items-start mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-1 text-xs font-semibold bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded">RIDE</span>
          </div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
            {ride.pickupLocation} → {ride.dropoffLocation}
          </h3>
          <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
            {displayDate} at {displayTime}
          </p>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${statusColor[ride.status?.toLowerCase()] || 'bg-gray-100 dark:bg-gray-700'}`}>
          {ride.status || 'Pending'}
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div>
          <p className="text-gray-600 dark:text-gray-400 text-sm">Distance</p>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">{ride.distance || '0'} km</p>
        </div>
        <div>
          <p className="text-gray-600 dark:text-gray-400 text-sm">Duration</p>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">{ride.duration || 'N/A'}</p>
        </div>
        <div>
          <p className="text-gray-600 dark:text-gray-400 text-sm">Amount Paid</p>
          <p className="text-lg font-semibold text-green-600">₹{ride.fare || '0'}</p>
        </div>
        <div>
          <p className="text-gray-600 dark:text-gray-400 text-sm">Driver Rating</p>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">
            {ride.driverRating ? `${ride.driverRating}/5` : 'Not rated'}
          </p>
        </div>
      </div>

      {ride.notes && (
        <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-700 rounded text-gray-700 dark:text-gray-300 text-sm">
          <p className="font-semibold mb-1">Notes:</p>
          <p>{ride.notes}</p>
        </div>
      )}
    </div>
  );
}

// Payment History Component
function PaymentHistoryTab({ payments }) {
  const [sortBy, setSortBy] = useState('date');

  const sortedPayments = [...payments].sort((a, b) => {
    if (sortBy === 'date') {
      return new Date(b.createdAt) - new Date(a.createdAt);
    } else if (sortBy === 'amount') {
      return b.amount - a.amount;
    }
    return 0;
  });

  if (payments.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-12 text-center">
        <CreditCard size={48} className="text-gray-400 mx-auto mb-4" />
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">No Payments Yet</h3>
        <p className="text-gray-600 dark:text-gray-400 mb-6">You haven't made any payments yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Sort Options */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 flex gap-4">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            value="date"
            checked={sortBy === 'date'}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-4 h-4"
          />
          <span className="text-gray-700 dark:text-gray-300">Recent First</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            value="amount"
            checked={sortBy === 'amount'}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-4 h-4"
          />
          <span className="text-gray-700 dark:text-gray-300">Highest Amount</span>
        </label>
      </div>

      {/* Summary Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-lg shadow-lg p-6">
          <p className="text-green-100 text-sm font-medium">Total Spent</p>
          <p className="text-3xl font-bold mt-2">₹{payments.reduce((sum, p) => sum + (p.amount || 0), 0).toFixed(2)}</p>
        </div>
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-lg shadow-lg p-6">
          <p className="text-blue-100 text-sm font-medium">Total Transactions</p>
          <p className="text-3xl font-bold mt-2">{payments.length}</p>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-lg shadow-lg p-6">
          <p className="text-purple-100 text-sm font-medium">Average Payment</p>
          <p className="text-3xl font-bold mt-2">₹{(payments.reduce((sum, p) => sum + (p.amount || 0), 0) / payments.length).toFixed(0)}</p>
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700">
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">Date</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">Description</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">Amount</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">Method</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">Status</th>
              </tr>
            </thead>
            <tbody>
              {sortedPayments.map(payment => (
                <tr key={payment._id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition">
                  <td className="px-6 py-4">
                    <span className="text-gray-900 dark:text-white font-medium">
                      {new Date(payment.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                    <p className="text-gray-500 dark:text-gray-400 text-xs mt-1">
                      {new Date(payment.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </td>
                  <td className="px-6 py-4 text-gray-700 dark:text-gray-300">{payment.description || payment.type || 'Ride Payment'}</td>
                  <td className="px-6 py-4">
                    <span className="text-lg font-bold text-gray-900 dark:text-white">₹{(payment.amount || 0).toFixed(2)}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-block px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full text-sm font-medium">
                      {payment.method || payment.paymentMethod || 'Online'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                      payment.status === 'completed' || payment.status === 'success'
                        ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300'
                        : payment.status === 'pending'
                        ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300'
                        : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300'
                    }`}>
                      {payment.status ? payment.status.charAt(0).toUpperCase() + payment.status.slice(1) : 'Completed'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
