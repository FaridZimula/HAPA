import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { UGANDA_REGIONS } from '../utils/marketplace';
import GoogleSignInButton from './GoogleSignInButton';
import { MailCheck, CheckCircle2 } from 'lucide-react';

export default function RegistrationForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [region, setRegion] = useState(UGANDA_REGIONS[0].name);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Email verification step after sign-up
  const [step, setStep] = useState<'register' | 'verify'>('register');
  const [verificationCode, setVerificationCode] = useState('');
  const [demoCode, setDemoCode] = useState<string | undefined>(undefined);

  const { register, verifyEmail, resendVerification } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      const result = await register(email, password, name, phone, region);
      setDemoCode(result.demoCode);
      setInfo(
        result.emailSent
          ? `We sent a 6-digit verification code to ${email}.`
          : `Enter the 6-digit verification code below to verify ${email}.`
      );
      setStep('verify');
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      await verifyEmail(email, verificationCode);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Invalid verification code.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    setError('');
    try {
      const res = await resendVerification(email);
      setDemoCode(res.demoCode);
      setInfo('A new 6-digit verification code has been generated.');
    } catch (err: any) {
      setError(err.message || 'Could not resend code.');
    }
  };

  if (step === 'verify') {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full p-8 bg-white rounded-2xl shadow-xl border border-gray-100">
          <div className="text-center mb-6">
            <Link to="/" className="inline-block mb-3">
              <img
                src="/images/HAPA LOGO.png"
                alt="HAPA"
                className="brand-logo h-12 w-auto mx-auto object-contain"
              />
            </Link>
            <div className="w-12 h-12 rounded-full bg-[#20ce41]/15 text-[#20ce41] flex items-center justify-center mx-auto mb-3">
              <MailCheck className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-bold text-[#150089]">Verify Your Email</h2>
            <p className="text-sm text-gray-500 mt-1">{info}</p>
          </div>

          {demoCode && (
            <div className="mb-5 p-3.5 bg-blue-50 border border-blue-200 rounded-xl text-center text-xs text-[#150089]">
              <p className="font-semibold">Verification Code (SMTP not configured yet):</p>
              <p className="text-2xl font-extrabold tracking-[0.25em] mt-1">{demoCode}</p>
            </div>
          )}

          {error && (
            <div className="mb-5 p-3.5 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleVerify} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                6-Digit Verification Code
              </label>
              <input
                type="text"
                maxLength={6}
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value)}
                placeholder="123456"
                required
                className="w-full px-4 py-3 text-center text-xl font-extrabold tracking-[0.3em] rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#20ce41] outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#20ce41] hover:bg-[#1ab338] text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-70"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>{isLoading ? 'Verifying...' : 'Verify Email & Continue'}</span>
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={handleResend}
              className="text-[#150089] font-bold hover:underline"
            >
              Resend Code
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="text-gray-500 hover:text-gray-800"
            >
              Skip for now →
            </button>
          </div>
        </div>
      </div>
    );
  }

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
          <h2 className="text-3xl font-bold text-[#150089] mb-2">Create Account</h2>
          <p className="text-gray-500 text-sm">Join HAPA Uganda today</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm">
            {error}
          </div>
        )}

        <div className="mb-6">
          <GoogleSignInButton
            text="signup_with"
            onSuccess={() => navigate('/')}
            onError={(msg) => setError(msg)}
          />
          <div className="mt-5 relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="px-3 bg-white text-gray-500">Or sign up with email</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#20ce41] focus:border-transparent transition-all outline-none"
              placeholder="Sarah Nakato"
              required
            />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#20ce41] focus:border-transparent transition-all outline-none"
              placeholder="name@example.com"
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="phone" className="block text-sm font-semibold text-gray-700 mb-1.5">
                Phone Number
              </label>
              <input
                type="tel"
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#20ce41] focus:border-transparent transition-all outline-none"
                placeholder="0765 458 906"
                required
              />
            </div>
            <div>
              <label htmlFor="region" className="block text-sm font-semibold text-gray-700 mb-1.5">
                Region / City
              </label>
              <select
                id="region"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#20ce41] focus:border-transparent transition-all outline-none bg-white"
              >
                {UGANDA_REGIONS.map((r) => (
                  <option key={r.name} value={r.name}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-1.5">
              Password
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#20ce41] focus:border-transparent transition-all outline-none"
              placeholder="••••••••"
              required
              minLength={6}
            />
          </div>
          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-semibold text-gray-700 mb-1.5"
            >
              Confirm Password
            </label>
            <input
              type="password"
              id="confirmPassword"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#20ce41] focus:border-transparent transition-all outline-none"
              placeholder="••••••••"
              required
              minLength={6}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#20ce41] text-white py-3 rounded-xl font-bold hover:bg-[#1ab338] transform active:scale-[0.98] transition-all shadow-lg shadow-[#20ce41]/20 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 text-center space-y-3">
          <p className="text-gray-600 text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-[#20ce41] font-bold hover:underline">
              Log In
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
