-- ============================================================
-- HIJRAHJOBS DATABASE SCHEMA
-- Run this in your Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- USERS TABLE (extends Supabase auth.users)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('job_seeker', 'employer')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- JOB SEEKERS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.job_seekers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  
  -- Personal Info
  full_name TEXT NOT NULL,
  phone TEXT,
  current_location TEXT,
  date_of_birth DATE,
  
  -- Professional Info
  current_title TEXT,
  years_of_experience TEXT,
  industry TEXT,
  skills TEXT[], -- Array of skills
  education TEXT,
  
  -- Hijrah-Specific Info
  willing_to_relocate BOOLEAN DEFAULT true,
  preferred_countries TEXT[], -- Array of countries
  visa_required BOOLEAN DEFAULT true,
  family_size TEXT,
  islamic_environment_priority INTEGER DEFAULT 3 CHECK (islamic_environment_priority >= 1 AND islamic_environment_priority <= 5),
  
  -- Files
  resume_url TEXT,
  photo_url TEXT,
  
  -- Profile Completeness
  profile_completeness INTEGER DEFAULT 0,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(user_id)
);

-- ============================================================
-- EMPLOYERS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.employers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  
  -- Company Details
  company_name TEXT NOT NULL,
  industry TEXT,
  company_size TEXT,
  location TEXT,
  website TEXT,
  founded_year TEXT,
  
  -- Description & Benefits
  description TEXT,
  benefits TEXT[], -- Array of benefits
  
  -- Islamic Workplace Features
  prayer_facilities BOOLEAN DEFAULT false,
  hijab_friendly BOOLEAN DEFAULT false,
  halal_food BOOLEAN DEFAULT false,
  islamic_environment_rating INTEGER DEFAULT 3 CHECK (islamic_environment_rating >= 1 AND islamic_environment_rating <= 5),
  
  -- Files
  logo_url TEXT,
  
  -- Contact Person
  contact_name TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  contact_position TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(user_id)
);

-- ============================================================
-- JOBS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.jobs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employer_id UUID REFERENCES public.employers(id) ON DELETE CASCADE,
  
  -- Basic Info
  title TEXT NOT NULL,
  job_type TEXT NOT NULL CHECK (job_type IN ('full-time', 'part-time', 'contract', 'temporary', 'internship')),
  category TEXT NOT NULL,
  location TEXT NOT NULL,
  country TEXT NOT NULL,
  remote BOOLEAN DEFAULT false,
  visa_sponsorship BOOLEAN DEFAULT false,
  
  -- Job Description
  role_description TEXT NOT NULL,
  responsibilities TEXT NOT NULL,
  requirements TEXT NOT NULL,
  
  -- Compensation
  salary_min INTEGER,
  salary_max INTEGER,
  currency TEXT DEFAULT 'USD',
  salary_period TEXT DEFAULT 'yearly' CHECK (salary_period IN ('yearly', 'monthly', 'hourly')),
  hide_salary BOOLEAN DEFAULT false,
  
  -- Hijrah-Friendly Features
  islamic_environment_rating INTEGER DEFAULT 3 CHECK (islamic_environment_rating >= 1 AND islamic_environment_rating <= 5),
  prayer_facilities BOOLEAN DEFAULT false,
  hijab_friendly BOOLEAN DEFAULT false,
  halal_food BOOLEAN DEFAULT false,
  
  -- Application
  application_email TEXT NOT NULL,
  application_url TEXT,
  application_instructions TEXT,
  
  -- Status
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'filled', 'closed')),
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- APPLICATIONS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_id UUID REFERENCES public.jobs(id) ON DELETE CASCADE,
  job_seeker_id UUID REFERENCES public.job_seekers(id) ON DELETE CASCADE,
  
  -- Application Status
  status TEXT DEFAULT 'reviewing' CHECK (status IN ('reviewing', 'shortlisted', 'rejected', 'hired')),
  
  -- Cover Letter / Notes
  cover_letter TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(job_id, job_seeker_id) -- One application per job per seeker
);

-- ============================================================
-- SAVED JOBS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.saved_jobs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_id UUID REFERENCES public.jobs(id) ON DELETE CASCADE,
  job_seeker_id UUID REFERENCES public.job_seekers(id) ON DELETE CASCADE,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(job_id, job_seeker_id) -- One save per job per seeker
);

-- ============================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_jobs_employer ON public.jobs(employer_id);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON public.jobs(status);
CREATE INDEX IF NOT EXISTS idx_jobs_country ON public.jobs(country);
CREATE INDEX IF NOT EXISTS idx_jobs_visa ON public.jobs(visa_sponsorship);
CREATE INDEX IF NOT EXISTS idx_applications_job ON public.applications(job_id);
CREATE INDEX IF NOT EXISTS idx_applications_seeker ON public.applications(job_seeker_id);
CREATE INDEX IF NOT EXISTS idx_applications_status ON public.applications(status);
CREATE INDEX IF NOT EXISTS idx_saved_jobs_seeker ON public.saved_jobs(job_seeker_id);

-- ============================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_seekers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_jobs ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can read and update their own profile
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Job Seekers: Users can manage their own data
CREATE POLICY "Job seekers can view own data" ON public.job_seekers
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Job seekers can update own data" ON public.job_seekers
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Job seekers can insert own data" ON public.job_seekers
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- Employers: Users can manage their own data, employers can see applicant data
CREATE POLICY "Employers can view own data" ON public.employers
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Employers can update own data" ON public.employers
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Employers can insert own data" ON public.employers
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- Jobs: Everyone can view active jobs, employers can manage their own
CREATE POLICY "Everyone can view active jobs" ON public.jobs
  FOR SELECT USING (status = 'active');

CREATE POLICY "Employers can insert jobs" ON public.jobs
  FOR INSERT WITH CHECK (
    employer_id IN (SELECT id FROM public.employers WHERE user_id = auth.uid())
  );

CREATE POLICY "Employers can update own jobs" ON public.jobs
  FOR UPDATE USING (
    employer_id IN (SELECT id FROM public.employers WHERE user_id = auth.uid())
  );

CREATE POLICY "Employers can delete own jobs" ON public.jobs
  FOR DELETE USING (
    employer_id IN (SELECT id FROM public.employers WHERE user_id = auth.uid())
  );

-- Applications: Job seekers can view their own, employers can view applications to their jobs
CREATE POLICY "Job seekers can view own applications" ON public.applications
  FOR SELECT USING (
    job_seeker_id IN (SELECT id FROM public.job_seekers WHERE user_id = auth.uid())
  );

CREATE POLICY "Employers can view applications to their jobs" ON public.applications
  FOR SELECT USING (
    job_id IN (
      SELECT j.id FROM public.jobs j
      JOIN public.employers e ON j.employer_id = e.id
      WHERE e.user_id = auth.uid()
    )
  );

CREATE POLICY "Job seekers can insert applications" ON public.applications
  FOR INSERT WITH CHECK (
    job_seeker_id IN (SELECT id FROM public.job_seekers WHERE user_id = auth.uid())
  );

CREATE POLICY "Employers can update application status" ON public.applications
  FOR UPDATE USING (
    job_id IN (
      SELECT j.id FROM public.jobs j
      JOIN public.employers e ON j.employer_id = e.id
      WHERE e.user_id = auth.uid()
    )
  );

-- Saved Jobs: Job seekers can manage their own
CREATE POLICY "Job seekers can view saved jobs" ON public.saved_jobs
  FOR SELECT USING (
    job_seeker_id IN (SELECT id FROM public.job_seekers WHERE user_id = auth.uid())
  );

CREATE POLICY "Job seekers can insert saved jobs" ON public.saved_jobs
  FOR INSERT WITH CHECK (
    job_seeker_id IN (SELECT id FROM public.job_seekers WHERE user_id = auth.uid())
  );

CREATE POLICY "Job seekers can delete saved jobs" ON public.saved_jobs
  FOR DELETE USING (
    job_seeker_id IN (SELECT id FROM public.job_seekers WHERE user_id = auth.uid())
  );

-- ============================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to all tables
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_job_seekers_updated_at BEFORE UPDATE ON public.job_seekers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_employers_updated_at BEFORE UPDATE ON public.employers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_jobs_updated_at BEFORE UPDATE ON public.jobs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_applications_updated_at BEFORE UPDATE ON public.applications
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- STORAGE BUCKETS FOR FILES
-- ============================================================
-- Note: Create these in Supabase Storage UI:
-- 1. resumes (private)
-- 2. photos (public)
-- 3. company-logos (public)

-- ============================================================
-- SCHEMA COMPLETE
-- ============================================================



