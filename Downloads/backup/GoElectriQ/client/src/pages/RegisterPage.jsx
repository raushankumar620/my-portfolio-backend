import { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { GoogleLogin } from '@react-oauth/google';
import { User, Mail, Phone, Lock, Loader2, Moon, Sun, ChevronRight, ShieldCheck, Sparkles } from 'lucide-react';

export default function RegisterPage() {
  const { register, loginWithGoogle, isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const phoneNum = phone.replace(/\D/g, '').slice(-10);
    if (phoneNum.length !== 10) {
      setError('Please enter a valid 10-digit mobile number');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      const result = await register(name, email, phoneNum, password);
      if (result.success) {
        navigate('/profile');
      } else {
        setError(result.message || 'Registration failed');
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
        navigate('/profile');
      } else {
        setError(result.message || 'Google sign-up failed');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Google sign-up failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleError = () => {
    setError('Google sign-in was cancelled or failed');
  };

  if (isAuthenticated) return <Navigate to="/profile" replace />;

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
        <div className="max-w-5xl mx-auto flex justify-center">
      

          <div className={`relative w-full max-w-2xl rounded-3xl shadow-2xl p-8 md:p-10 border ${isDark ? 'bg-gray-900/90 border-gray-700' : 'bg-white/90 border-emerald-100'} backdrop-blur-xl`}>
            <div className={`absolute -top-6 -right-6 h-20 w-20 rounded-full blur-2xl ${isDark ? 'bg-emerald-500/20' : 'bg-emerald-300/40'}`} />
            <h1 className={`text-3xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Create account
            </h1>
            <p className={`text-sm mb-6 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
              Register to start booking electric rides with Go ElectriQ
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
                  text="signup_with"
                  shape="rectangular"
                />
              </div>
              <div className={`relative my-6 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                <span className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-current" />
                </span>
                <span className="relative flex justify-center text-xs uppercase">
                  <span className={`px-2 ${isDark ? 'bg-gray-900' : 'bg-white'}`}>
                    Or register with email
                  </span>
                </span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="name"
                  className={`block text-sm font-medium mb-1.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}
                >
                  Full name
                </label>
                <div className="relative">
                  <User
                    className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${
                      isDark ? 'text-gray-500' : 'text-gray-400'
                    }`}
                  />
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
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
                  htmlFor="phone"
                  className={`block text-sm font-medium mb-1.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}
                >
                  Mobile number
                </label>
                <div className="relative">
                  <Phone
                    className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${
                      isDark ? 'text-gray-500' : 'text-gray-400'
                    }`}
                  />
                  <input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="9876543210"
                    required
                    maxLength={10}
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
                    placeholder="Min 6 characters"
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
                    Creating account...
                  </>
                ) : (
                  'Create account'
                )}
              </button>
            </form>

            <p className={`mt-6 text-center text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
              Already have an account?{' '}
              <Link
                to="/login"
                className={`font-semibold hover:underline inline-flex items-center gap-1 ${
                  isDark ? 'text-emerald-300' : 'text-emerald-700'
                }`}
              >
                Sign in <ChevronRight size={15} />
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
