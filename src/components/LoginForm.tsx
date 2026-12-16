import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import GoogleSignInButton from './GoogleSignInButton';

export default function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as any)?.from?.pathname || '/';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err: any) {
      setError(err.message || 'Failed to login. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full p-8 bg-white rounded-2xl shadow-xl border border-gray-100">
        <div className="text-center mb-8">
          <Link to="/" className="inline-block mb-4">
            <img
              src="/images/HAPA LOGO.png"
              alt="HAPA"
              className="brand-logo h-14 w-auto mx-auto object-contain"
            />
          </Link>
          <h2 className="text-3xl font-bold text-[#150089] mb-2">Welcome Back</h2>
          <p className="text-gray-500 text-sm">Sign in to your HAPA Uganda account</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm rounded-r-md">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
              Email Address
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#20ce41] focus:border-transparent transition-all outline-none"
              placeholder="name@example.com"
              required
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
              Password
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#20ce41] focus:border-transparent transition-all outline-none"
              placeholder="••••••••"
              required
            />
          </div>

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center text-gray-600">
              <input
                type="checkbox"
                className="rounded border-gray-300 text-[#20ce41] focus:ring-[#20ce41] mr-2"
              />
              Remember me
            </label>
            <Link to="/forgot-password" className="text-[#20ce41] font-semibold hover:underline">
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#20ce41] text-white py-3 rounded-xl font-bold hover:bg-[#1ab338] transform active:scale-[0.98] transition-all shadow-lg shadow-[#20ce41]/20 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-7 relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-white text-gray-500">Or continue with</span>
          </div>
        </div>

        <div className="mt-5">
          <GoogleSignInButton
            text="signin_with"
            onSuccess={() => navigate(from, { replace: true })}
            onError={(msg) => setError(msg)}
          />
        </div>

        <div className="mt-8 text-center space-y-3">
          <p className="text-gray-600 text-sm">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="text-[#20ce41] font-bold hover:underline">
              Join HAPA Now
            </Link>
          </p>
          <Link to="/" className="inline-block text-xs font-semibold text-[#150089] hover:text-[#20ce41]">
            ← Back to HAPA Store
          </Link>
        </div>
      </div>
    </div>
  );
}
