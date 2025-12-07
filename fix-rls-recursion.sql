-- ============================================================
-- FIX RLS INFINITE RECURSION ERROR
-- Run this in Supabase SQL Editor
-- ============================================================

-- Drop existing problematic policies if they exist
DROP POLICY IF EXISTS "Job seekers can view own data" ON public.job_seekers;
DROP POLICY IF EXISTS "Combined job seekers access policy" ON public.job_seekers;

-- Create a SECURITY DEFINER function to get job seeker ID (bypasses RLS)
-- This breaks the recursion cycle by running with elevated privileges
CREATE OR REPLACE FUNCTION public.get_job_seeker_id_for_user(user_uuid UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  seeker_id UUID;
BEGIN
  SELECT id INTO seeker_id
  FROM public.job_seekers
  WHERE user_id = user_uuid
  LIMIT 1;
  
  RETURN seeker_id;
END;
$$;

-- Recreate simple SELECT policy for job_seekers (no recursion)
CREATE POLICY "Job seekers can view own data" ON public.job_seekers
  FOR SELECT USING (user_id = auth.uid());

-- Update applications INSERT policy to use the SECURITY DEFINER function
-- This prevents recursion because the function bypasses RLS
DROP POLICY IF EXISTS "Job seekers can insert applications" ON public.applications;

CREATE POLICY "Job seekers can insert applications" ON public.applications
  FOR INSERT WITH CHECK (
    job_seeker_id = public.get_job_seeker_id_for_user(auth.uid())
  );

-- Also update saved_jobs policies to use the function (prevent future issues)
DROP POLICY IF EXISTS "Job seekers can insert saved jobs" ON public.saved_jobs;

CREATE POLICY "Job seekers can insert saved jobs" ON public.saved_jobs
  FOR INSERT WITH CHECK (
    job_seeker_id = public.get_job_seeker_id_for_user(auth.uid())
  );

-- Update SELECT policies for saved_jobs and applications to use the function
DROP POLICY IF EXISTS "Job seekers can view saved jobs" ON public.saved_jobs;

CREATE POLICY "Job seekers can view saved jobs" ON public.saved_jobs
  FOR SELECT USING (
    job_seeker_id = public.get_job_seeker_id_for_user(auth.uid())
  );

DROP POLICY IF EXISTS "Job seekers can view own applications" ON public.applications;

CREATE POLICY "Job seekers can view own applications" ON public.applications
  FOR SELECT USING (
    job_seeker_id = public.get_job_seeker_id_for_user(auth.uid())
  );

DROP POLICY IF EXISTS "Job seekers can delete saved jobs" ON public.saved_jobs;

CREATE POLICY "Job seekers can delete saved jobs" ON public.saved_jobs
  FOR DELETE USING (
    job_seeker_id = public.get_job_seeker_id_for_user(auth.uid())
  );

-- Grant execute permission on the function to authenticated users
GRANT EXECUTE ON FUNCTION public.get_job_seeker_id_for_user(UUID) TO authenticated;
