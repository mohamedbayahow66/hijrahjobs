# RLS Recursion Error & Navbar Auth Display Fix

## What Was Fixed

### 1. RLS Infinite Recursion Error Fix

**Problem:** When job seekers click "Quick Apply", they get an "infinite recursion detected in policy for relation 'job_seekers'" error.

**Solution:** Created a SECURITY DEFINER function that bypasses RLS to break the recursion cycle.

**File Created:** `fix-rls-recursion.sql`

**What to do:**
1. Open Supabase Dashboard
2. Go to SQL Editor
3. Copy and paste the contents of `fix-rls-recursion.sql`
4. Run the SQL script

**What it does:**
- Creates a `get_job_seeker_id_for_user()` function that runs with elevated privileges
- Updates RLS policies to use this function instead of direct queries
- Prevents recursion by bypassing RLS checks in the function

### 2. Navbar Auth Display Fix

**Problem:** Navbar wasn't showing user information when signed in.

**Solution:** Updated Navbar component to:
- Add timeout protection to prevent hanging on auth checks
- Properly display user name/email when logged in
- Show "Sign Out" button when authenticated
- Show "Login/Sign Up" when not authenticated

**File Modified:** `src/components/Navbar.tsx`

**What was changed:**
- Added `withTimeout` utility to prevent hanging async calls
- Added safety timeout (3 seconds) to force showing Login/Sign Up if auth check takes too long
- Improved error handling to always set loading to false

## Testing

### Test 1: Quick Apply (Job Seeker)
1. Log in as a job seeker
2. Go to `/jobs`
3. Click "Quick Apply" on any job
4. Should work without recursion error
5. Button should change to "✓ Applied"

### Test 2: Navbar Display
1. Log in as any user (job seeker or employer)
2. Check the Navbar
3. Should show your name/email instead of "Login/Sign Up"
4. Should show "Sign Out" button
5. Click "Sign Out" - should log out and show "Login/Sign Up" again

### Test 3: Not Logged In
1. Make sure you're logged out
2. Check the Navbar
3. Should show "Login" and "Sign Up" buttons
4. Should NOT show "Loading..." indefinitely

## If Issues Persist

### For RLS Error:
1. Check Supabase Dashboard → Logs for any errors
2. Verify the SQL script ran successfully
3. Check that the function `get_job_seeker_id_for_user` exists:
   ```sql
   SELECT * FROM pg_proc WHERE proname = 'get_job_seeker_id_for_user';
   ```

### For Navbar:
1. Check browser console for errors
2. Verify Supabase connection is working
3. Check that `getUserProfile` function exists in `src/lib/auth.ts`
4. Try refreshing the page

## Files Modified

1. `fix-rls-recursion.sql` - SQL script to fix RLS recursion
2. `src/components/Navbar.tsx` - Added timeout protection and improved auth display

