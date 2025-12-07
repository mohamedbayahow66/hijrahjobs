-- ============================================================
-- FIX EMPLOYER APPLICATIONS RLS POLICIES
-- This script fixes RLS policies to allow employers to view
-- applications for their jobs without RLS recursion issues
-- ============================================================

-- Step 1: Create SECURITY DEFINER function to check job ownership
-- This avoids RLS recursion by using SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.is_employer_of_job(job_uuid uuid, user_uuid uuid)
RETURNS boolean 
LANGUAGE sql 
SECURITY DEFINER 
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM public.jobs j
    INNER JOIN public.employers e ON j.employer_id = e.id
    WHERE j.id = job_uuid AND e.user_id = user_uuid
  );
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.is_employer_of_job(uuid, uuid) TO authenticated;

-- Step 2: Drop the existing policy that uses JOINs (which can cause RLS recursion)
DROP POLICY IF EXISTS "Employers can view applications to their jobs" ON public.applications;

-- Step 3: Create new policy using the SECURITY DEFINER function
CREATE POLICY "Employers can view applications for their jobs" ON public.applications
  FOR SELECT
  USING (public.is_employer_of_job(job_id, auth.uid()));

-- Step 4: Also update the UPDATE policy to use the same function
DROP POLICY IF EXISTS "Employers can update application status" ON public.applications;

CREATE POLICY "Employers can update application status" ON public.applications
  FOR UPDATE
  USING (public.is_employer_of_job(job_id, auth.uid()));

-- ============================================================
-- VERIFICATION QUERIES (run these to test)
-- ============================================================

-- Test 1: Check if function exists and works
-- SELECT public.is_employer_of_job('<job_uuid>', auth.uid());

-- Test 2: Check if applications are visible (run as employer)
-- SELECT * FROM public.applications 
-- WHERE public.is_employer_of_job(job_id, auth.uid());

-- Test 3: Check policies on applications table
-- SELECT polname, polcmd, polqual 
-- FROM pg_policy
-- WHERE tablename = 'applications';

