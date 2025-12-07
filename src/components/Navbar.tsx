/**
 * NAVBAR COMPONENT - Mobile-First Design
 * Displays: Logo, Navigation Links, Login/Signup buttons or User info/Sign Out
 * Mobile: Hamburger menu | Desktop: Full navigation bar
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUserProfile, signOut } from '../lib/auth';
import { supabase } from '../lib/supabase';

// Timeout wrapper utility to prevent hanging async calls
const withTimeout = <T,>(promise: Promise<T>, timeoutMs: number = 2000): Promise<T> => {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => 
      setTimeout(() => reject(new Error('Timeout')), timeoutMs)
    )
  ]);
};

export default function Navbar() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Check auth state and load user data
  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Wrap getSession with timeout to prevent hanging
        const sessionResult = await withTimeout(
          supabase.auth.getSession(),
          2000
        );
        
        const { data: { session } } = sessionResult;
        
        if (session?.user) {
          // CRITICAL: Clear userProfile before loading new data to prevent stale role
          setUserProfile(null);
          setUser(session.user);
          setLoading(false);
          
          // Load fresh profile data for current session's user
          loadUserData(session.user).catch(() => {
            setUserProfile(null);
          });
        } else {
          // No session - clear all auth state immediately
          setUser(null);
          setUserProfile(null);
          setLoading(false);
        }
      } catch (error) {
        // On any error (including timeout), assume not logged in
        console.warn('Auth check failed or timed out:', error);
        setUser(null);
        setUserProfile(null);
        setLoading(false);
      }
    };

    checkAuth();

    // Safety timeout: if still loading after 3 seconds, show Login/Sign Up
    const safetyTimeout = setTimeout(() => {
      setLoading((currentLoading) => {
        if (currentLoading) {
          console.warn('Auth check taking too long, showing Login/Sign Up');
          return false;
        }
        return currentLoading;
      });
    }, 3000);

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        clearTimeout(safetyTimeout); // Clear safety timeout if auth state changes
        
        // CRITICAL: Clear userProfile immediately to prevent stale role data
        // This ensures each tab shows the correct role for its current session
        setUserProfile(null);
        
        if (session?.user) {
          setUser(session.user);
          setLoading(false);
          // Load fresh profile data for current session's user
          loadUserData(session.user).catch(() => {
            setUserProfile(null);
          });
        } else {
          // No session - clear all auth state immediately
          setUser(null);
          setUserProfile(null);
          setLoading(false);
        }
      }
    );

    return () => {
      subscription.unsubscribe();
      clearTimeout(safetyTimeout);
    };
  }, []);

  // Load user and profile data
  const loadUserData = async (userData: any) => {
    setUser(userData);
    try {
      const profile = await getUserProfile(userData.id);
      
      // CRITICAL: Only set profile if it exists and has a valid role
      if (!profile || !profile.role) {
        console.warn('Profile missing or has no role:', profile);
        setUserProfile(null);
        return;
      }
      
      // Normalize role to lowercase for consistent comparison
      const normalizedRole = String(profile.role).trim().toLowerCase();
      
      // Ensure role is exactly 'job_seeker' or 'employer' (case-insensitive check)
      if (normalizedRole !== 'job_seeker' && normalizedRole !== 'employer') {
        console.warn('Invalid role in profile:', profile.role);
        setUserProfile(null);
        return;
      }
      
      // Create normalized profile with lowercase role for consistent checks
      const normalizedProfile = {
        ...profile,
        role: normalizedRole // Store normalized (lowercase) role
      };
      
      setUserProfile(normalizedProfile);
      
      // Try to get full name from job seeker or employer profile
      // CRITICAL: Always preserve the role when updating profile
      if (normalizedRole === 'job_seeker') {
        try {
          const { data: jobSeeker } = await supabase
            .from('job_seekers')
            .select('full_name')
            .eq('user_id', userData.id)
            .single();
          if (jobSeeker?.full_name) {
            // Explicitly preserve role to prevent any accidental overwrites
            setUserProfile({ 
              ...normalizedProfile, 
              role: 'job_seeker', // Explicitly preserve normalized role
              displayName: jobSeeker.full_name 
            });
          }
        } catch (error) {
          // Job seeker profile might not exist yet
        }
      } else if (normalizedRole === 'employer') {
        try {
          const { data: employer } = await supabase
            .from('employers')
            .select('company_name, contact_name')
            .eq('user_id', userData.id)
            .single();
          if (employer) {
            // Explicitly preserve role to prevent any accidental overwrites
            setUserProfile({ 
              ...normalizedProfile, 
              role: 'employer', // Explicitly preserve normalized role
              displayName: employer.contact_name || userData.email,
              companyName: employer.company_name // Store company name for display
            });
          }
        } catch (error) {
          // Employer profile might not exist yet
        }
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      setUserProfile(null);
    }
  };

  // Handle sign out
  const handleSignOut = async () => {
    try {
      await signOut();
      setUser(null);
      setUserProfile(null);
      navigate('/');
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  // Get display name (prefer full name, fallback to email)
  const getUserDisplayName = () => {
    if (userProfile?.displayName) {
      return userProfile.displayName;
    }
    return user?.email || 'User';
  };

  // Get role-based display name with prefix
  const getRoleBasedDisplayName = () => {
    if (!userProfile) return getUserDisplayName();
    
    const role = userProfile.role;
    const baseName = userProfile.displayName || user?.email || 'User';
    
    if (role === 'job_seeker') {
      return `Job Seeker – ${baseName}`;
    } else if (role === 'employer' && userProfile.companyName) {
      return `Employer – ${userProfile.companyName}`;
    } else if (role === 'employer') {
      return `Employer – ${baseName}`;
    }
    
    return baseName;
  };

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <span className="text-2xl font-bold text-primary-600">
              🕌 HijrahJobs
            </span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <a href="/" className="text-gray-700 hover:text-primary-600 font-medium">
              Home
            </a>
            {/* Only show Dashboard for employers - EXPLICIT checks to prevent job seekers from seeing it */}
            {!loading && 
             userProfile && 
             typeof userProfile.role === 'string' &&
             userProfile.role === 'employer' && 
             userProfile.role !== 'job_seeker' &&
             userProfile.role !== 'Job Seeker' &&
             String(userProfile.role).toLowerCase() !== 'job_seeker' &&
             user && 
             user.id === userProfile.id && (
              <a href="/employer/dashboard" className="text-gray-700 hover:text-primary-600 font-medium">
                Dashboard
              </a>
            )}
            <a href="/jobs" className="text-gray-700 hover:text-primary-600 font-medium">
              Jobs
            </a>
            <a href="/resources" className="text-gray-700 hover:text-primary-600 font-medium">
              Resources
            </a>
            
            {loading ? (
              <div className="text-gray-500 text-sm">Loading...</div>
            ) : user ? (
              <>
                <div className="flex items-center space-x-2">
                  <span className="text-gray-700 font-medium">
                    {getUserDisplayName()}
                  </span>
                  {userProfile && (
                    <span className="text-gray-500 text-sm">
                      {getRoleBasedDisplayName()}
                    </span>
                  )}
                </div>
                <button
                  onClick={handleSignOut}
                  className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-300 transition"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <a 
                  href="/login" 
                  className="text-gray-700 hover:text-primary-600 font-medium"
                >
                  Login
                </a>
                <a 
                  href="/signup" 
                  className="bg-primary-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-700 transition"
                >
                  Sign Up
                </a>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-gray-700 hover:text-primary-600 focus:outline-none"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200">
          <div className="px-4 pt-2 pb-4 space-y-3">
            <a 
              href="/" 
              className="block text-gray-700 hover:text-primary-600 font-medium py-2"
            >
              Home
            </a>
            {/* Only show Dashboard for employers - EXPLICIT checks to prevent job seekers from seeing it */}
            {!loading && 
             userProfile && 
             typeof userProfile.role === 'string' &&
             userProfile.role === 'employer' && 
             userProfile.role !== 'job_seeker' &&
             userProfile.role !== 'Job Seeker' &&
             String(userProfile.role).toLowerCase() !== 'job_seeker' &&
             user && 
             user.id === userProfile.id && (
              <a 
                href="/employer/dashboard" 
                className="block text-gray-700 hover:text-primary-600 font-medium py-2"
              >
                Dashboard
              </a>
            )}
            <a 
              href="/jobs" 
              className="block text-gray-700 hover:text-primary-600 font-medium py-2"
            >
              Jobs
            </a>
            <a 
              href="/resources" 
              className="block text-gray-700 hover:text-primary-600 font-medium py-2"
            >
              Resources
            </a>
            
            {loading ? (
              <div className="text-gray-500 text-sm py-2">Loading...</div>
            ) : user ? (
              <>
                <div className="border-t border-gray-200 pt-3 mt-3">
                  <div className="space-y-1 py-2">
                    <div className="text-gray-700 font-semibold">
                      {getUserDisplayName()}
                    </div>
                    {userProfile && (
                      <div className="text-gray-500 text-sm">
                        {getRoleBasedDisplayName()}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={handleSignOut}
                    className="w-full bg-gray-200 text-gray-700 px-4 py-3 rounded-lg font-medium hover:bg-gray-300 transition text-center"
                  >
                    Sign Out
                  </button>
                </div>
              </>
            ) : (
              <>
                <a 
                  href="/login" 
                  className="block text-gray-700 hover:text-primary-600 font-medium py-2"
                >
                  Login
                </a>
                <a 
                  href="/signup" 
                  className="block bg-primary-600 text-white px-4 py-3 rounded-lg font-medium hover:bg-primary-700 transition text-center"
                >
                  Sign Up
                </a>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

