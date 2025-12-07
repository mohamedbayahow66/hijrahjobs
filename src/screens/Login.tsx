/**
 * LOGIN SCREEN - Mobile-First Design
 * Connected to Supabase Authentication
 * 
 * Features:
 * - Email & Password fields
 * - Role selection: Job Seeker or Employer
 * - "Forgot Password?" link
 * - Large, friendly input fields
 * - Clear CTA button
 */

import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { signIn, getUserProfile } from '../lib/auth';

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'job_seeker' | 'employer'>('job_seeker');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // Validate inputs
      if (!email || !password) {
        setError('Please enter both email and password');
        setLoading(false);
        return;
      }

      // Sign in with Supabase
      const { user } = await signIn(email, password);
      
      if (!user) {
        throw new Error('Login failed. Please try again.');
      }

      // Get user profile to verify role
      const profile = await getUserProfile(user.id);
      
      if (!profile) {
        throw new Error('User profile not found. Please contact support.');
      }

      // Verify role matches selected role
      if (profile.role !== role) {
        const correctRole = profile.role === 'job_seeker' ? 'Job Seeker' : 'Employer';
        setError(`This account is registered as ${correctRole}. Please select the correct role.`);
        setLoading(false);
        return;
      }

      // Role matches - check for redirect path
      const redirectPath = searchParams.get('redirect') || '/jobs';
      
      // If redirect path contains /apply/, navigate to review screen
      if (redirectPath.includes('/apply/')) {
        sessionStorage.removeItem('pendingApplicationJobId');
        navigate(redirectPath);
      } else {
        // Normal navigation based on role
        if (role === 'job_seeker') {
          navigate(redirectPath);
        } else {
          navigate('/employer/dashboard');
        }
      }
    } catch (err: any) {
      console.error('Login error:', err);
      
      // Handle specific error types
      if (err.message?.includes('Invalid login credentials') || 
          err.message?.includes('Invalid email or password') ||
          err.message?.includes('Email not confirmed')) {
        setError('Invalid email or password. Please check your credentials and try again.');
      } else if (err.message?.includes('network') || err.message?.includes('fetch')) {
        setError('Network error. Please check your connection and try again.');
      } else if (err.message?.includes('Email not confirmed')) {
        setError('Please verify your email before logging in. Check your inbox for a confirmation link.');
      } else {
        setError(err.message || 'An error occurred during login. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome Back
          </h1>
          <p className="text-gray-600">
            Sign in to continue your Hijrah journey
          </p>
        </div>

        {/* Login Form */}
        <div className="bg-white rounded-xl shadow-lg p-6 sm:p-8">
          <form onSubmit={handleLogin} className="space-y-6">
            
            {/* Role Selection - Large Toggle Buttons */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                I am a:
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setRole('job_seeker');
                    if (error) setError(null);
                  }}
                  disabled={loading}
                  className={`py-4 px-4 rounded-lg font-semibold transition ${
                    role === 'job_seeker'
                      ? 'bg-primary-600 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  🔍 Job Seeker
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRole('employer');
                    if (error) setError(null);
                  }}
                  disabled={loading}
                  className={`py-4 px-4 rounded-lg font-semibold transition ${
                    role === 'employer'
                      ? 'bg-gold-500 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  💼 Employer
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            {/* Email Field - Large & Friendly */}
            <div>
              <label 
                htmlFor="email" 
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-base"
                placeholder="you@example.com"
                disabled={loading}
              />
            </div>

            {/* Password Field */}
            <div>
              <label 
                htmlFor="password" 
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(null);
                }}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-base"
                placeholder="Enter your password"
                disabled={loading}
              />
            </div>

            {/* Forgot Password Link */}
            <div className="text-right">
              <a 
                href="/forgot-password" 
                className="text-sm text-primary-600 hover:text-primary-700 font-medium"
              >
                Forgot password?
              </a>
            </div>

            {/* Submit Button - Large & Clear */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-4 rounded-lg font-semibold text-lg text-white transition shadow-md ${
                loading
                  ? 'opacity-50 cursor-not-allowed'
                  : role === 'job_seeker'
                  ? 'bg-primary-600 hover:bg-primary-700'
                  : 'bg-gold-500 hover:bg-gold-600'
              }`}
            >
              {loading 
                ? 'Logging in...' 
                : role === 'job_seeker' 
                  ? 'Login as Job Seeker' 
                  : 'Login as Employer'
              }
            </button>
          </form>

          {/* Sign Up Link */}
          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Don't have an account?{' '}
              <a 
                href="/signup" 
                className="text-primary-600 hover:text-primary-700 font-semibold"
              >
                Sign up
              </a>
            </p>
          </div>
        </div>

        {/* Back to Home */}
        <div className="text-center mt-6">
          <a 
            href="/" 
            className="text-gray-600 hover:text-gray-900 text-sm"
          >
            ← Back to Home
          </a>
        </div>
      </div>
    </div>
  );
}

