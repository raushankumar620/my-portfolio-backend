import { BrowserRouter, Routes, Route, Outlet, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar'; // ✅ ADD THIS
import Loader from './components/Loader';

import Home from './pages/home';
import AboutPage from './pages/publicpage/Aboutpage.jsx';
import ContactPage from './pages/publicpage/contactpage.jsx';
import ServicesPage from './pages/publicpage/ServicesPage.jsx';
import PublicPricingPage from './pages/publicpage/PublicPricingPage.jsx';
import ReviewsPage from './pages/publicpage/ReviewsPage.jsx';
import PartnerPage from './pages/partnerpage';
import ReferPage from './pages/publicpage/Referpage.jsx';
import FeedbackPage from './pages/publicpage/feedbackpage.jsx';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AirportRidePage from './pages/Airportride';
import TempleRidePage from './pages/TempleRide';
import IntercityRidePageEU from './pages/IntercityRide';
import LocalRidePage from './pages/LocalRide';
import ToursPage from './pages/ToursPage.jsx';
import PrivacyPolicyPage from './pages/publicpage/PrivacyPolicyPage.jsx';
import RefundPolicyPage from './pages/publicpage/RefundPolicyPage.jsx';
import TermsAndConditionsPage from './pages/publicpage/TermsAndConditionsPage.jsx';
import DriverPartnerPolicyPage from './pages/publicpage/DriverPartnerPolicyPage.jsx';

import UserDashboard from './pages/user/UserDashboard';
import UserProfile from './pages/user/UserProfile';
import UserBookings from './pages/user/UserBookings';
import UserPayments from './pages/user/UserPayments';

import DashboardPage from './pages/admin/DashboardPage';
import UsersPage from './pages/admin/UsersPage';
import DriversPage from './pages/admin/DriversPage';
import BookingsPage from './pages/admin/BookingsPage';
import ToursAdminPage from './pages/admin/ToursPage';
import PackagesPage from './pages/admin/PackagesPage';
import PricingPage from './pages/admin/PricingPage';
import FeedbackAdminPage from './pages/admin/FeedbackPage';
import PaymentsPage from './pages/admin/PaymentsPage';
import SettingsPage from './pages/admin/SettingsPage';
import AdminProfilePage from './pages/admin/AdminProfilePage';

import { useAuth } from './context/AuthContext.jsx';


// ================= PROTECTED ROUTE =================
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );

  if (!user) return <Navigate to="/login" replace />;

  return children;
}


// ================= ADMIN ROUTES =================
const AdminGuard = (Component) => {
  return function Wrapped() {
    const { user, loading } = useAuth();

    if (loading)
      return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

    if (!user || user.role !== 'admin') return <Navigate to="/" replace />;

    return <Component />;
  };
};


// ================= LAYOUTS =================

// ✅ PUBLIC LAYOUT (Navbar included)
function PublicLayout() {
  return (
    <>
      <Navbar />

      <main className="pt-14 md:pt-0 min-h-screen pb-16 md:pb-0 bg-[#fafafa] dark:bg-black text-slate-900 dark:text-zinc-100 transition-colors duration-300">
        <Outlet />
      </main>
    </>
  );
}

// ✅ DASHBOARD / ADMIN LAYOUT (NO Navbar)
function DashboardLayout() {
  return (
    <main className="min-h-screen bg-[#fafafa] dark:bg-black text-slate-900 dark:text-zinc-100">
      <Outlet />
    </main>
  );
}


// ================= 404 =================
function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#fafafa] dark:bg-black px-4 transition-colors duration-300">
      <div className="text-center max-w-md">
        <h1 className="text-6xl sm:text-7xl font-bold text-slate-900 dark:text-white mb-2">
          404
        </h1>
        <p className="text-base sm:text-lg text-slate-500 dark:text-zinc-400 mb-6">
          Page not found
        </p>
        <a
          href="/"
          className="inline-block px-6 py-3 bg-[#FBBF24] text-slate-900 rounded-lg hover:bg-[#F59E0B] font-semibold transition-all duration-200 shadow-lg hover:shadow-xl"
        >
          Go home
        </a>
      </div>
    </div>
  );
}


// ================= APP =================
function App() {
  return (
    <>
      <Loader />
      <BrowserRouter>
        <Routes>

          {/* ================= PUBLIC ROUTES ================= */}
          <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/pricing" element={<PublicPricingPage />} />
          <Route path="/reviews" element={<ReviewsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/partner" element={<PartnerPage />} />
          <Route path="/refer" element={<ReferPage />} />
          <Route path="/feedback" element={<FeedbackPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/airport" element={<AirportRidePage />} />
          <Route path="/temple-ride" element={<TempleRidePage />} />
          <Route path="/intercity-ride" element={<IntercityRidePageEU />} />
          <Route path="/local-ride" element={<LocalRidePage />} />
          <Route path="/tours" element={<ToursPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/refund-policy" element={<RefundPolicyPage />} />
          <Route path="/terms-and-conditions" element={<TermsAndConditionsPage />} />
          <Route path="/driver-partner-policy" element={<DriverPartnerPolicyPage />} />

          {/* Protected inside public */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
              </ProtectedRoute>
            }
          />
        </Route>


        {/* ================= USER DASHBOARD ================= */}
        <Route element={<DashboardLayout />}>
          <Route path="/user" element={<Navigate to="/user/dashboard" replace />} />
          <Route
            path="/user/dashboard"
            element={
              <ProtectedRoute>
                <UserDashboard />
              </ProtectedRoute>
            }
          />
          <Route path="/user/profile" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
          <Route path="/user/bookings" element={<ProtectedRoute><UserBookings /></ProtectedRoute>} />
          <Route path="/user/payments" element={<ProtectedRoute><UserPayments /></ProtectedRoute>} />
        </Route>


        {/* ================= ADMIN ROUTES ================= */}
        <Route element={<DashboardLayout />}>
          <Route path="/admin" element={AdminGuard(DashboardPage)()} />
          <Route path="/admin/users" element={AdminGuard(UsersPage)()} />
          <Route path="/admin/drivers" element={AdminGuard(DriversPage)()} />
          <Route path="/admin/bookings" element={AdminGuard(BookingsPage)()} />
          <Route path="/admin/tours" element={AdminGuard(ToursAdminPage)()} />
          <Route path="/admin/packages" element={AdminGuard(PackagesPage)()} />
          <Route path="/admin/pricing" element={AdminGuard(PricingPage)()} />
          <Route path="/admin/payments" element={AdminGuard(PaymentsPage)()} />
          <Route path="/admin/feedback" element={AdminGuard(FeedbackAdminPage)()} />
          <Route path="/admin/settings" element={AdminGuard(SettingsPage)()} />
          <Route path="/admin/profile" element={AdminGuard(AdminProfilePage)()} />
        </Route>


        {/* ================= 404 ================= */}
        <Route path="*" element={<NotFound />} />

      </Routes>
    </BrowserRouter>
    </>
  );
}

export default App;