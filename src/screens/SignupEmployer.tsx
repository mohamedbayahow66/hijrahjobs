/**
 * EMPLOYER SIGNUP SCREEN - Mobile-First Design
 * Connected to Supabase Authentication
 * 
 * Basic registration fields for employers
 * Full company profile setup happens later in Phase 4
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signUp } from '../lib/auth';

export default function SignupEmployer() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    contactName: '',
    companyName: '',
    email: '',
    password: '',
    confirmPassword: '',
    agreeToTerms: false
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match!');
      return;
    }
    
    if (!formData.agreeToTerms) {
      setError('Please agree to the terms and conditions');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    
    setLoading(true);
    
    try {
      // Call Supabase signup
      await signUp({
        email: formData.email,
        password: formData.password,
        fullName: formData.contactName,
        role: 'employer',
        companyName: formData.companyName
      });
      
      // Success - redirect to profile setup
      navigate('/employer/profile/setup');
    } catch (err: any) {
      // Handle errors
      console.error('Signup error:', err);
      
      if (err.message?.includes('already registered') || err.message?.includes('already exists')) {
        setError('This email is already registered. Please use a different email or log in.');
      } else if (err.message?.includes('password')) {
        setError('Password is too weak. Please use a stronger password.');
      } else if (err.message?.includes('email')) {
        setError('Invalid email address. Please check and try again.');
      } else {
        setError(err.message || 'An error occurred during signup. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    // Clear error when user starts typing
    if (error) setError(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">💼</div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Create Employer Account
          </h1>
          <p className="text-gray-600">
            Start hiring talented Muslim professionals
          </p>
        </div>

        {/* Signup Form */}
        <div className="bg-white rounded-xl shadow-lg p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}
            
            {/* Contact Name */}
            <div>
              <label 
                htmlFor="contactName" 
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Your Full Name *
              </label>
              <input
                id="contactName"
                name="contactName"
                type="text"
                required
                value={formData.contactName}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent text-base"
                placeholder="Ahmed Abdullah"
                disabled={loading}
              />
            </div>

            {/* Company Name */}
            <div>
              <label 
                htmlFor="companyName" 
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Company Name *
              </label>
              <input
                id="companyName"
                name="companyName"
                type="text"
                required
                value={formData.companyName}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent text-base"
                placeholder="ABC Corporation"
                disabled={loading}
              />
            </div>

            {/* Email */}
            <div>
              <label 
                htmlFor="email" 
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Work Email Address *
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent text-base"
                placeholder="you@company.com"
                disabled={loading}
              />
              <p className="mt-1 text-xs text-gray-500">
                Use your company email address
              </p>
            </div>

            {/* Password */}
            <div>
              <label 
                htmlFor="password" 
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Password *
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={formData.password}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent text-base"
                placeholder="Minimum 8 characters"
                minLength={8}
                disabled={loading}
              />
              <p className="mt-1 text-xs text-gray-500">
                At least 8 characters
              </p>
            </div>

            {/* Confirm Password */}
            <div>
              <label 
                htmlFor="confirmPassword" 
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Confirm Password *
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent text-base"
                placeholder="Re-enter your password"
                minLength={8}
                disabled={loading}
              />
            </div>

            {/* Terms & Conditions */}
            <div className="flex items-start">
              <input
                id="agreeToTerms"
                name="agreeToTerms"
                type="checkbox"
                required
                checked={formData.agreeToTerms}
                onChange={handleChange}
                className="mt-1 h-4 w-4 text-gold-500 focus:ring-gold-500 border-gray-300 rounded"
                disabled={loading}
              />
              <label htmlFor="agreeToTerms" className="ml-3 text-sm text-gray-700">
                I agree to the{' '}
                <a href="/terms" className="text-gold-600 hover:text-gold-700 font-medium">
                  Terms of Service
                </a>
                {' '}and{' '}
                <a href="/privacy" className="text-gold-600 hover:text-gold-700 font-medium">
                  Privacy Policy
                </a>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full bg-gold-500 text-white py-4 rounded-lg font-semibold text-lg transition shadow-md ${
                loading 
                  ? 'opacity-50 cursor-not-allowed' 
                  : 'hover:bg-gold-600'
              }`}
            >
              {loading ? 'Creating Account...' : 'Create Employer Account'}
            </button>
          </form>

          {/* Login Link */}
          <div className="mt-6 text-center">
            <p className="text-gray-600 text-sm">
              Already have an account?{' '}
              <a 
                href="/login" 
                className="text-gold-600 hover:text-gold-700 font-semibold"
              >
                Log in
              </a>
            </p>
          </div>
        </div>

        {/* Back Link */}
        <div className="text-center mt-6">
          <a 
            href="/signup" 
            className="text-gray-600 hover:text-gray-900 text-sm"
          >
            ← Back to role selection
          </a>
        </div>
      </div>
    </div>
  );
}

