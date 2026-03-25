import { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { GoogleLogin } from '@react-oauth/google';
import { Mail, Lock, Loader2, Moon, Sun, ChevronRight, ShieldCheck, Sparkles } from 'lucide-react';

export default function LoginPage() {
  const { login, loginWithGoogle, isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await login(email, password);
      if (result.success) {
        navigate('/');
      } else {
        setError(result.message || 'Login failed');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setError('');
    setLoading(true);
    try {
      const result = await loginWithGoogle(credentialResponse.credential);
      if (result.success) {
        navigate('/');
      } else {
        setError(result.message || 'Google login failed');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Google login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleError = () => {
    setError('Google sign-in was cancelled or failed');
  };

  if (isAuthenticated) return <Navigate to="/" replace />;

  const isDark = theme === 'dark';

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900' : 'bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50'}`}>
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-0">
        <div className={`absolute -top-24 -left-16 h-72 w-72 rounded-full blur-3xl ${isDark ? 'bg-emerald-500/20' : 'bg-emerald-300/35'}`} />
        <div className={`absolute top-28 -right-16 h-80 w-80 rounded-full blur-3xl ${isDark ? 'bg-blue-500/20' : 'bg-blue-300/35'}`} />
        <div className={`absolute -bottom-20 left-1/3 h-72 w-72 rounded-full blur-3xl ${isDark ? 'bg-cyan-500/10' : 'bg-cyan-200/40'}`} />
        <div
          className={`absolute inset-0 opacity-40 ${
            isDark
              ? 'bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)]'
              : 'bg-[linear-gradient(to_right,rgba(15,23,42,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.05)_1px,transparent_1px)]'
          } bg-[size:36px_36px]`}
        />
      </div>

   

      <div className="relative z-10 px-4 md:px-12 py-10 md:py-14">
        <div className="max-w-5xl mx-auto grid lg:grid-cols-2 gap-8 items-stretch">
          <div className={`${isDark ? 'bg-gradient-to-br from-emerald-900/40 via-gray-800 to-blue-900/40 border-gray-700' : 'bg-gradient-to-br from-emerald-100 via-blue-50 to-emerald-50 border-emerald-100'} hidden lg:flex rounded-3xl border p-10 flex-col justify-between shadow-xl`}>
            <div>
              <p className={`inline-flex text-xs font-bold px-3 py-1 rounded-full ${isDark ? 'bg-gray-700 text-emerald-300' : 'bg-white text-emerald-700'} border ${isDark ? 'border-gray-600' : 'border-emerald-100'}`}>
                WELCOME BACK
              </p>
              <h2 className={`mt-5 text-4xl font-extrabold leading-tight ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                Continue your
                <span className="block bg-gradient-to-r from-emerald-500 to-blue-600 bg-clip-text text-transparent">electric journey</span>
              </h2>
              <p className={`mt-4 text-sm leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                Login to manage bookings, check ride history, and access your Go ElectriQ profile from one dashboard.
              </p>
              <div className="mt-8 space-y-3">
                <div className={`flex items-center gap-3 text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  <ShieldCheck size={16} className="text-emerald-500" /> Secure sign-in with encrypted authentication
                </div>
                <div className={`flex items-center gap-3 text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  <Sparkles size={16} className="text-blue-500" /> Faster bookings with saved profile details
                </div>
              </div>
            </div>
            <div className={`rounded-2xl p-4 border ${isDark ? 'bg-gray-800/70 border-gray-700 text-gray-300' : 'bg-white border-emerald-100 text-gray-600'}`}>
              Trusted EV mobility across Jaipur with cleaner, quieter rides.
            </div>
          </div>

          <div className={`relative w-full rounded-3xl shadow-2xl p-8 md:p-10 border ${isDark ? 'bg-gray-900/90 border-gray-700' : 'bg-white/90 border-emerald-100'} backdrop-blur-xl`}>
            <div className={`absolute -top-6 -right-6 h-20 w-20 rounded-full blur-2xl ${isDark ? 'bg-emerald-500/20' : 'bg-emerald-300/40'}`} />
            <h1 className={`text-3xl font-bold mb-2 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
              Welcome back
            </h1>
            <p className={`text-sm mb-6 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              Sign in to your Go ElectriQ account
            </p>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-500/10 text-red-500 text-sm">{error}</div>
            )}

            <div className="mb-6">
              <div className="mb-4 flex justify-center">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={handleGoogleError}
                  useOneTap={false}
                  theme={isDark ? 'filled_black' : 'outline'}
                  size="large"
                  text="continue_with"
                  shape="rectangular"
                />
              </div>
              <div className={`relative my-6 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                <span className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-current" />
                </span>
                <span className="relative flex justify-center text-xs uppercase">
                  <span className={`px-2 ${isDark ? 'bg-gray-900' : 'bg-white'}`}>
                    Or continue with email
                  </span>
                </span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className={`block text-sm font-medium mb-1.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}
                >
                  Email
                </label>
                <div className="relative">
                  <Mail
                    className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${
                      isDark ? 'text-gray-500' : 'text-gray-400'
                    }`}
                  />
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className={`w-full pl-12 pr-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent ${
                      isDark
                        ? 'bg-gray-800 border-gray-600 text-white placeholder-gray-500'
                        : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className={`block text-sm font-medium mb-1.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}
                >
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${
                      isDark ? 'text-gray-500' : 'text-gray-400'
                    }`}
                  />
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    minLength={6}
                    className={`w-full pl-12 pr-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent ${
                      isDark
                        ? 'bg-gray-800 border-gray-600 text-white placeholder-gray-500'
                        : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'
                    }`}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-emerald-500 to-blue-600 text-white font-semibold rounded-xl hover:shadow-lg transition disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Sign in'
                )}
              </button>
            </form>

            <p className={`mt-6 text-center text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              Don&apos;t have an account?{' '}
              <Link to="/register" className="text-emerald-600 dark:text-emerald-400 font-semibold hover:underline inline-flex items-center gap-1">
                Sign up <ChevronRight size={15} />
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
