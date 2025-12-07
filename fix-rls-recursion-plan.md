# Fix RLS Infinite Recursion Error for job_seekers Table

## Problem Analysis
The error "infinite recursion detected in policy for relation 'job_seekers'" occurs because multiple RLS policies on the `job_seekers` table are creating circular dependencies. When `getJobSeekerId()` queries the table, it triggers policies that query `applications`, which references `job_seekers` again, causing infinite recursion.

## Root Cause
1. Multiple SELECT policies exist on `job_seekers`:
   - "Job seekers can view own data" (user_id = auth.uid())
   - "Employers can view applicant resume URLs" (queries applications → job_seekers)
   - "Employers can view applicant profiles" (queries applications → job_seekers)

2. When a job seeker queries their own data, Supabase evaluates ALL policies
3. The employer policies query `applications` table which references `job_seekers`
4. This triggers the policies again, creating infinite recursion

## Solution Strategy

### Option 1: Combine Policies with OR Logic (Recommended)
Combine all SELECT policies into a single policy using OR logic to avoid conflicts.

### Option 2: Use Security Definer Functions
Create a function with SECURITY DEFINER to bypass RLS for specific checks.

### Option 3: Simplify Employer Policies
Remove the circular dependency by using a different approach for employer access.

## Implementation Plan

### Step 1: Drop Conflicting Policies
Remove the existing policies that cause recursion:
- "Employers can view applicant resume URLs"
- "Employers can view applicant profiles"

### Step 2: Create Combined Policy
Create a single SELECT policy that handles both cases:
- Job seekers viewing their own data
- Employers viewing applicant data (without recursion)

### Step 3: Test the Fix
Verify that:
- Job seekers can query their own data
- Employers can view applicant data
- No recursion errors occur

## SQL Fix

```sql
-- Step 1: Drop the problematic policies
DROP POLICY IF EXISTS "Employers can view applicant resume URLs" ON public.job_seekers;
DROP POLICY IF EXISTS "Employers can view applicant profiles" ON public.job_seekers;

-- Step 2: Create a combined policy that avoids recursion
-- This policy uses a subquery that doesn't trigger job_seekers policies
CREATE POLICY "Job seekers and employers can view appropriate data" ON public.job_seekers
  FOR SELECT USING (
    -- Job seekers can view their own data
    user_id = auth.uid()
    OR
    -- Employers can view applicants (using EXISTS to avoid recursion)
    EXISTS (
      SELECT 1
      FROM public.applications a
      JOIN public.jobs j ON a.job_id = j.id
      JOIN public.employers e ON j.employer_id = e.id
      WHERE e.user_id = auth.uid()
      AND a.job_seeker_id = job_seekers.id
    )
  );
```

## Alternative: Use Security Definer Function

If the combined policy still causes issues, use a function:

```sql
-- Create a function that bypasses RLS for checking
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
```

## Testing Checklist

After applying the fix:
- [ ] Job seekers can query their own data
- [ ] Employers can view applicant data
- [ ] No infinite recursion errors
- [ ] Quick Apply functionality works
- [ ] Resume viewing works for employers
- [ ] No console errors

