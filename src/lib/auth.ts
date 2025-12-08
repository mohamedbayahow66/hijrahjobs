/**
 * AUTHENTICATION UTILITIES
 * Helper functions for Supabase authentication
 */

import { supabase } from './supabase';

export interface SignupData {
  email: string;
  password: string;
  fullName: string;
  role: 'job_seeker' | 'employer';
  companyName?: string; // For employers
}

/**
 * Sign up a new user
 */
export async function signUp(data: SignupData) {
  const { email, password, fullName, role, companyName } = data;
  
  // Create auth user
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
  });
  
  if (authError) throw authError;
  if (!authData.user) throw new Error('User creation failed');
  
  // Create profile
  const { error: profileError } = await supabase
    .from('profiles')
    .insert({
      id: authData.user.id,
      email,
      role
    });
  
  if (profileError) throw profileError;
  
  // Create role-specific record
  if (role === 'job_seeker') {
    const { error: seekerError } = await supabase
      .from('job_seekers')
      .insert({
        user_id: authData.user.id,
        full_name: fullName,
        profile_completeness: 20 // Basic signup = 20%
      });
    
    if (seekerError) throw seekerError;
  } else {
    const { error: employerError } = await supabase
      .from('employers')
      .insert({
        user_id: authData.user.id,
        company_name: companyName || '',
        contact_name: fullName
      });
    
    if (employerError) throw employerError;
  }
  
  // Send welcome email via Edge Function (non-blocking)
  // User is already created, so email failure won't affect signup
  try {
    const { error: emailError } = await supabase.functions.invoke('send-welcome-email', {
      body: { 
        userId: authData.user.id,
        email: email,
        fullName: fullName,
        role: role
      }
    });
    
    if (emailError) {
      // Log error but don't throw - user was successfully created
      console.error('Failed to send welcome email:', emailError);
    } else {
      console.log('Welcome email sent successfully');
    }
  } catch (emailErr) {
    // Catch any unexpected errors in email sending
    console.error('Error calling welcome email function:', emailErr);
    // Don't throw - user was successfully created
  }
  
  return authData;
}

/**
 * Sign in a user
 */
export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });
  
  if (error) throw error;
  if (!data.user) throw new Error('Login failed. Please try again.');
  return data;
}

/**
 * Sign out current user
 */
export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

/**
 * Get current user
 */
export async function getCurrentUser() {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

/**
 * Get user profile with role
 */
export async function getUserProfile(userId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  
  if (error) throw error;
  return data;
}

/**
 * Send password reset email
 */
export async function resetPassword(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  });
  
  if (error) throw error;
}

/**
 * Update password
 */
export async function updatePassword(newPassword: string) {
  const { error } = await supabase.auth.updateUser({
    password: newPassword
  });
  
  if (error) throw error;
}

/**
 * Get current employer record
 */
export async function getCurrentEmployer() {
  const user = await getCurrentUser();
  if (!user) throw new Error('User not authenticated');
  
  const { data, error } = await supabase
    .from('employers')
    .select('*')
    .eq('user_id', user.id)
    .single();
  
  if (error && error.code !== 'PGRST116') throw error; // PGRST116 = no rows returned
  return data;
}

/**
 * Update employer profile
 */
export async function updateEmployerProfile(data: {
  company_name?: string;
  industry?: string;
  company_size?: string;
  location?: string;
  website?: string;
  founded_year?: string;
  description?: string;
  benefits?: string[];
  prayer_facilities?: boolean;
  hijab_friendly?: boolean;
  halal_food?: boolean;
  islamic_environment_rating?: number;
  logo_url?: string;
  contact_name?: string;
  contact_email?: string;
  contact_phone?: string;
  contact_position?: string;
}) {
  const user = await getCurrentUser();
  if (!user) throw new Error('User not authenticated');
  
  const { error } = await supabase
    .from('employers')
    .update(data)
    .eq('user_id', user.id);
  
  if (error) throw error;
}

/**
 * Upload company logo to Supabase Storage
 */
export async function uploadCompanyLogo(file: File, userId: string): Promise<string> {
  // Get file extension
  const fileExt = file.name.split('.').pop();
  const fileName = `${userId}/logo.${fileExt}`;
  
  // Upload file (upsert replaces if exists)
  const { error: uploadError } = await supabase.storage
    .from('company-logos')
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: true // Replace if exists
    });
  
  if (uploadError) throw uploadError;
  
  // Get public URL
  const { data } = supabase.storage
    .from('company-logos')
    .getPublicUrl(fileName);
  
  if (!data?.publicUrl) {
    throw new Error('Failed to get logo URL');
  }
  
  return data.publicUrl;
}

/**
 * Get current job seeker record
 */
export async function getCurrentJobSeeker() {
  const user = await getCurrentUser();
  if (!user) throw new Error('User not authenticated');
  
  const { data, error } = await supabase
    .from('job_seekers')
    .select('*')
    .eq('user_id', user.id)
    .single();
  
  if (error && error.code !== 'PGRST116') throw error; // PGRST116 = no rows returned
  return data;
}

/**
 * Update job seeker profile
 */
export async function updateJobSeekerProfile(data: {
  full_name?: string;
  phone?: string;
  current_location?: string;
  date_of_birth?: string;
  current_title?: string;
  years_of_experience?: string;
  industry?: string;
  skills?: string[];
  education?: string;
  willing_to_relocate?: boolean;
  preferred_countries?: string[];
  visa_required?: boolean;
  family_size?: string;
  islamic_environment_priority?: number;
  resume_url?: string;
  photo_url?: string;
  profile_completeness?: number;
}) {
  const user = await getCurrentUser();
  if (!user) throw new Error('User not authenticated');
  
  const { error } = await supabase
    .from('job_seekers')
    .update(data)
    .eq('user_id', user.id);
  
  if (error) throw error;
}

/**
 * Upload resume to Supabase Storage
 */
export async function uploadResume(file: File, userId: string): Promise<string> {
  // Validate file type (PDF or DOCX)
  const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Only PDF and DOCX files are allowed');
  }
  
  // Validate file size (max 5MB)
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('File size must be less than 5MB');
  }
  
  // Get file extension
  const fileExt = file.name.split('.').pop();
  const fileName = `${userId}/resume.${fileExt}`;
  
  // Upload file (upsert replaces if exists)
  const { error: uploadError } = await supabase.storage
    .from('resumes')
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: true
    });
  
  if (uploadError) throw uploadError;
  
  // Return storage path (not public URL since bucket is private)
  return fileName;
}

/**
 * Check if user is authenticated (safe check, doesn't throw)
 */
export async function checkAuthentication(): Promise<boolean> {
  try {
    const user = await getCurrentUser();
    return !!user;
  } catch (error) {
    return false;
  }
}

/**
 * Get current job seeker record ID
 */
export async function getJobSeekerId(): Promise<string> {
  const user = await getCurrentUser();
  if (!user) throw new Error('User not authenticated');
  
  const { data, error } = await supabase
    .from('job_seekers')
    .select('id')
    .eq('user_id', user.id)
    .single();
  
  if (error) throw error;
  if (!data) throw new Error('Job seeker profile not found. Please complete your profile.');
  
  return data.id;
}

/**
 * Validate if a string is a valid UUID format
 */
function isValidUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

/**
 * Get job by ID from database
 */
export async function getJobById(jobId: string) {
  // Validate UUID format
  if (!isValidUUID(jobId)) {
    throw new Error('Invalid job ID format');
  }

  const { data: job, error } = await supabase
    .from('jobs')
    .select('*')
    .eq('id', jobId)
    .eq('status', 'active')
    .single();

  if (error) throw error;
  if (!job) throw new Error('Job not found or no longer available');

  return job;
}

/**
 * Quick apply to a job
 */
export async function quickApply(jobId: string): Promise<any> {
  const user = await getCurrentUser();
  if (!user) throw new Error('User not authenticated');
  
  // Validate jobId is a valid UUID format
  if (!isValidUUID(jobId)) {
    throw new Error('Invalid job ID format. Please select a valid job from the job listings.');
  }
  
  // Get job seeker ID
  const jobSeekerId = await getJobSeekerId();
  
  // Check if application already exists
  const { data: existingApp, error: checkError } = await supabase
    .from('applications')
    .select('id')
    .eq('job_id', jobId)
    .eq('job_seeker_id', jobSeekerId)
    .single();
  
  if (checkError && checkError.code !== 'PGRST116') {
    // PGRST116 = no rows returned (which is fine)
    throw checkError;
  }
  
  if (existingApp) {
    throw new Error('You have already applied to this job');
  }
  
  // Create application
  const { data: application, error } = await supabase
    .from('applications')
    .insert({
      job_id: jobId,
      job_seeker_id: jobSeekerId,
      status: 'reviewing',
      cover_letter: null
    })
    .select()
    .single();
  
  if (error) throw error;
  if (!application) throw new Error('Failed to create application');
  
  // Send confirmation email to job seeker via Edge Function (non-blocking)
  // Application is already created, so email failure won't affect the application
  try {
    const { error: emailError } = await supabase.functions.invoke('send-application-email', {
      body: { applicationId: application.id }
    });
    
    if (emailError) {
      // Log error but don't throw - application was successfully created
      console.error('Failed to send confirmation email:', emailError);
      // Application still succeeds even if email fails
    } else {
      console.log('Confirmation email sent successfully');
    }
  } catch (emailErr) {
    // Catch any unexpected errors in email sending
    console.error('Error calling email function:', emailErr);
    // Don't throw - application was successfully created
  }
  
  // Send notification email to employer via Edge Function (non-blocking)
  try {
    const { error: notificationError } = await supabase.functions.invoke('send-employer-notification', {
      body: { applicationId: application.id }
    });
    
    if (notificationError) {
      // Log error but don't throw - application was successfully created
      console.error('Failed to send employer notification:', notificationError);
    } else {
      console.log('Employer notification sent successfully');
    }
  } catch (notificationErr) {
    // Catch any unexpected errors in notification sending
    console.error('Error calling employer notification function:', notificationErr);
    // Don't throw - application was successfully created
  }
  
  return application;
}

/**
 * Get job seeker profile data for application review screen
 */
export async function getJobSeekerProfileForApplication() {
  const user = await getCurrentUser();
  if (!user) throw new Error('User not authenticated');
  
  // Fetch email from profiles
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('email')
    .eq('id', user.id)
    .single();
  
  if (profileError) throw profileError;
  
  // Fetch job seeker data
  const { data: jobSeeker, error: jobSeekerError } = await supabase
    .from('job_seekers')
    .select('full_name, phone, skills, years_of_experience, resume_url')
    .eq('user_id', user.id)
    .single();
  
  // If job seeker doesn't exist, return profile only
  if (jobSeekerError && jobSeekerError.code === 'PGRST116') {
    return {
      email: profile.email,
      full_name: '',
      phone: '',
      skills: [],
      years_of_experience: '',
      resume_url: null
    };
  }
  
  if (jobSeekerError) throw jobSeekerError;
  
  return {
    email: profile.email,
    full_name: jobSeeker.full_name || '',
    phone: jobSeeker.phone || '',
    skills: jobSeeker.skills || [],
    years_of_experience: jobSeeker.years_of_experience || '',
    resume_url: jobSeeker.resume_url || null
  };
}

/**
 * Save job seeker profile data (auto-save during application review)
 */
export async function saveJobSeekerProfileForApplication(data: {
  full_name?: string;
  phone?: string;
  skills?: string[];
  years_of_experience?: string;
  resume_url?: string;
}) {
  const user = await getCurrentUser();
  if (!user) throw new Error('User not authenticated');
  
  console.log('saveJobSeekerProfileForApplication called with resume_url:', data.resume_url || 'none');
  
  // Check if job_seeker record exists
  const existing = await getCurrentJobSeeker();
  
  if (!existing) {
    // Create new job_seeker record
    console.log('Creating new job_seeker record with resume_url:', data.resume_url || 'none');
    const { error, data: insertedData } = await supabase
      .from('job_seekers')
      .insert({
        user_id: user.id,
        ...data
      })
      .select('id, resume_url')
      .single();
    if (error) {
      console.error('Error creating job_seeker record:', error);
      throw error;
    }
    console.log('Job seeker record created, resume_url saved:', insertedData?.resume_url || 'none');
  } else {
    // Update existing record
    console.log('Updating existing job_seeker record, setting resume_url:', data.resume_url || 'none');
    const { error, data: updatedData } = await supabase
      .from('job_seekers')
      .update(data)
      .eq('user_id', user.id)
      .select('id, resume_url')
      .single();
    if (error) {
      console.error('Error updating job_seeker record:', error);
      throw error;
    }
    console.log('Job seeker record updated, resume_url now:', updatedData?.resume_url || 'none');
  }
}

/**
 * Get application by ID for confirmation screen
 */
export async function getApplicationById(applicationId: string) {
  // First get the application with job and job seeker
  const { data: application, error: appError } = await supabase
    .from('applications')
    .select(`
      *,
      jobs (
        id,
        title,
        location,
        country,
        job_type,
        employer_id
      ),
      job_seekers (
        full_name
      )
    `)
    .eq('id', applicationId)
    .single();
  
  if (appError) throw appError;
  if (!application || !application.jobs) throw new Error('Application not found');
  
  // Then get the employer company name
  if (application.jobs.employer_id) {
    const { data: employer, error: empError } = await supabase
      .from('employers')
      .select('company_name')
      .eq('id', application.jobs.employer_id)
      .single();
    
    if (!empError && employer) {
      // Add company name to jobs object
      (application.jobs as any).employers = { company_name: employer.company_name };
    }
  }
  
  return application;
}

/**
 * Post a new job
 */
export async function postJob(data: {
  title: string;
  jobType: string;
  category: string;
  location: string;
  country: string;
  remote: boolean;
  visaSponsorship: boolean;
  roleDescription: string;
  responsibilities: string;
  requirements: string;
  salaryMin: string;
  salaryMax: string;
  currency: string;
  salaryPeriod: string;
  hidePublish: boolean;
  islamicEnvironmentRating: number;
  prayerFacilities: boolean;
  hijabFriendly: boolean;
  halalFood: boolean;
  applicationEmail: string;
  applicationUrl?: string;
  applicationInstructions?: string;
}) {
  const user = await getCurrentUser();
  if (!user) throw new Error('User not authenticated');
  
  // Get employer record to get employer_id
  const employer = await getCurrentEmployer();
  if (!employer) {
    throw new Error('Please complete your employer profile before posting jobs');
  }
  
  // Map form data to database schema
  const jobData: any = {
    employer_id: employer.id,
    title: data.title,
    job_type: data.jobType,
    category: data.category,
    location: data.location,
    country: data.country,
    remote: data.remote,
    visa_sponsorship: data.visaSponsorship,
    role_description: data.roleDescription,
    responsibilities: data.responsibilities,
    requirements: data.requirements,
    salary_min: parseInt(data.salaryMin) || null,
    salary_max: parseInt(data.salaryMax) || null,
    currency: data.currency,
    salary_period: data.salaryPeriod,
    hide_salary: data.hidePublish,
    islamic_environment_rating: data.islamicEnvironmentRating,
    prayer_facilities: data.prayerFacilities,
    hijab_friendly: data.hijabFriendly,
    halal_food: data.halalFood,
    application_email: data.applicationEmail,
    application_url: data.applicationUrl || null,
    application_instructions: data.applicationInstructions || null,
    status: 'active'
  };
  
  // Insert job into database
  const { data: job, error } = await supabase
    .from('jobs')
    .insert(jobData)
    .select()
    .single();
  
  if (error) throw error;
  if (!job) throw new Error('Failed to create job');
  
  return job;
}

