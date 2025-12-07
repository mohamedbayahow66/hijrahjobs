# 🔧 SUPABASE SETUP GUIDE FOR HIJRAHJOBS

## ✅ COMPLETED:
- ✅ Supabase client installed
- ✅ Environment variables configured (.env)
- ✅ Supabase client initialized
- ✅ Authentication utilities created
- ✅ Database schema prepared

---

## 📋 NEXT STEPS TO COMPLETE BACKEND INTEGRATION:

### 1. CREATE DATABASE SCHEMA IN SUPABASE

1. Go to your Supabase project: https://supabase.com/dashboard/project/pkoqkadalpsjyztoxcip
2. Click on **SQL Editor** in the left sidebar
3. Click **"New Query"**
4. Open the file `supabase-schema.sql` in this project
5. **Copy ALL the SQL code** from that file
6. **Paste it** into the Supabase SQL Editor
7. Click **"Run"** button (or press Ctrl+Enter / Cmd+Enter)
8. Wait for "Success. No rows returned" message

This will create:
- ✅ All database tables (profiles, job_seekers, employers, jobs, applications, saved_jobs)
- ✅ Indexes for performance
- ✅ Row Level Security (RLS) policies
- ✅ Triggers for auto-updating timestamps

---

### 2. ENABLE EMAIL AUTHENTICATION

1. In Supabase Dashboard, go to **Authentication** → **Providers**
2. Make sure **Email** provider is enabled (it should be by default)
3. **Disable** email confirmation for testing:
   - Go to **Authentication** → **Settings**
   - Under **"Email Auth"**, toggle **OFF** "Enable email confirmations"
   - This allows instant signup for testing (enable it later for production)

---

### 3. CREATE STORAGE BUCKETS

1. Go to **Storage** in the left sidebar
2. Click **"New Bucket"**
3. Create **3 buckets:**

   **Bucket 1: resumes**
   - Name: `resumes`
   - Public: **NO** (private)
   - File size limit: 5 MB
   - Allowed MIME types: `application/pdf`

   **Bucket 2: photos**
   - Name: `photos`
   - Public: **YES**
   - File size limit: 2 MB
   - Allowed MIME types: `image/*`

   **Bucket 3: company-logos**
   - Name: `company-logos`
   - Public: **YES**
   - File size limit: 2 MB
   - Allowed MIME types: `image/*`

4. For each bucket, set **Storage Policies**:
   - Go to bucket → Policies → New Policy
   - Create policies for INSERT, SELECT, UPDATE, DELETE as needed

---

### 4. RESTART YOUR DEV SERVER

After setting up Supabase, restart your development server to load the environment variables:

```bash
# Stop the current server (Ctrl+C in terminal)
# Then restart:
npm run dev
```

---

### 5. TEST THE INTEGRATION

1. Go to http://localhost:5173/signup
2. Try creating a **Job Seeker** account
3. Try creating an **Employer** account
4. Check Supabase Dashboard → **Authentication** → **Users** to see if users were created
5. Check **Table Editor** → **profiles** to see if profile records exist

---

## 🔍 VERIFICATION CHECKLIST

After completing setup, verify:

- [ ] Can signup as Job Seeker
- [ ] Can signup as Employer
- [ ] Can login with created account
- [ ] User appears in Supabase Authentication dashboard
- [ ] Profile record created in profiles table
- [ ] Job seeker/employer record created in respective table
- [ ] Can logout successfully

---

## 🐛 TROUBLESHOOTING

### "Missing environment variables" error
- Make sure `.env` file exists in project root
- Restart dev server after creating .env
- Verify variables start with `VITE_`

### "User creation failed"
- Check Supabase dashboard → Authentication → Settings
- Verify Email provider is enabled
- Disable email confirmations for testing

### Database errors
- Verify SQL schema was run successfully
- Check Supabase SQL Editor for any error messages
- Make sure all tables were created (check Table Editor)

### RLS (Row Level Security) errors
- RLS policies are in the schema
- If issues persist, temporarily disable RLS for testing:
  ```sql
  ALTER TABLE table_name DISABLE ROW LEVEL SECURITY;
  ```
  (Re-enable for production!)

---

## 📝 WHAT'S BEEN INTEGRATED SO FAR

### Connected Files:
- `src/lib/supabase.ts` - Supabase client
- `src/lib/auth.ts` - Authentication utilities
- `.env` - Environment variables

### Ready to Connect:
- All screens are ready to integrate
- Just need to replace dummy data with Supabase queries
- Authentication flow is set up

---

## 🚀 NEXT: CONNECT SCREENS TO BACKEND

Once Supabase setup is complete, we'll connect:
1. Login/Signup screens (already have auth functions)
2. Profile creation flows
3. Job posting
4. Job browsing with real data
5. Applications system
6. File uploads

---

## 📞 NEED HELP?

If you encounter issues:
1. Check Supabase Dashboard logs
2. Check browser console for errors
3. Verify all environment variables are set
4. Make sure SQL schema ran successfully

---

**Current Status:** Backend configured, waiting for Supabase dashboard setup ✅



