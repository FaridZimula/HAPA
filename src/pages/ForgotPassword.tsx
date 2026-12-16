import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, Mail, CheckCircle2, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ForgotPassword() {
  const { forgotPassword, resetPassword } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [demoCode, setDemoCode] = useState<string | undefined>(undefined);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const res = await forgotPassword(email);
      setDemoCode(res.demoCode);
      setMessage(
        res.emailSent
          ? `We sent a 6-digit password reset code to ${email}.`
          : `Enter the 6-digit reset code below to set a new password for ${email}.`
      );
      setStep('reset');
    } catch (err: any) {
      setError(err.message || 'Could not send reset code.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      const msg = await resetPassword(email, code, newPassword);
      setMessage(msg);
      setStep('done');
    } catch (err: any) {
      setError(err.message || 'Could not reset password.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full p-8 bg-white rounded-2xl shadow-xl border border-gray-100">
        <div className="text-center mb-5">
          <Link to="/" className="inline-block">
            <img
              src="/images/HAPA LOGO.png"
              alt="HAPA"
              className="brand-logo h-12 w-auto mx-auto object-contain"
            />
          </Link>
        </div>
        {step === 'done' ? (
          <div className="text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#20ce41]/15 text-[#20ce41] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-[#150089]">Password Reset!</h2>
            <p className="text-sm text-gray-600">{message}</p>
            <button
              onClick={() => navigate('/login')}
              className="w-full bg-[#20ce41] hover:bg-[#1ab338] text-white py-3 rounded-xl font-bold transition-colors"
            >
              Sign In Now
            </button>
          </div>
        ) : step === 'request' ? (
          <>
            <div className="text-center mb-7">
              <div className="w-12 h-12 rounded-full bg-[#150089]/10 text-[#150089] flex items-center justify-center mx-auto mb-3">
                <Mail className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold text-[#150089]">Forgot Password?</h2>
              <p className="text-sm text-gray-500 mt-1">
                Enter your email and we&apos;ll send a 6-digit code to reset your password.
              </p>
            </div>

            {error && (
              <div className="mb-5 p-3.5 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleRequestCode} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#20ce41] outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#150089] hover:bg-[#0f0066] text-white py-3 rounded-xl font-bold transition-colors disabled:opacity-70"
              >
                {isLoading ? 'Sending Code...' : 'Send Reset Code'}
              </button>
            </form>

            <div className="mt-6 text-center">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#150089] hover:text-[#20ce41]"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Sign In
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-full bg-[#20ce41]/15 text-[#20ce41] flex items-center justify-center mx-auto mb-3">
                <KeyRound className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold text-[#150089]">Reset Password</h2>
              <p className="text-xs text-gray-500 mt-1">{message}</p>
            </div>

            {demoCode && (
              <div className="mb-5 p-3.5 bg-blue-50 border border-blue-200 rounded-xl text-center text-xs text-[#150089]">
                <p className="font-semibold">Reset Code (SMTP not configured yet):</p>
                <p className="text-2xl font-extrabold tracking-[0.25em] mt-1">{demoCode}</p>
              </div>
            )}

            {error && (
              <div className="mb-5 p-3.5 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  6-Digit Reset Code
                </label>
                <input
                  type="text"
                  maxLength={6}
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="123456"
                  className="w-full px-4 py-2.5 text-center text-lg font-extrabold tracking-[0.3em] rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#20ce41] outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#20ce41] outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#20ce41] outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#20ce41] hover:bg-[#1ab338] text-white py-3 rounded-xl font-bold transition-colors disabled:opacity-70"
              >
                {isLoading ? 'Updating Password...' : 'Save New Password'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

