# 🗄️ SQL Migration - Run This First

## Copy and paste this SQL into your Supabase SQL Editor:

```sql
-- ============================================================
-- MIGRATION: Add Email Tracking to Applications Table
-- Run this in your Supabase SQL Editor
-- ============================================================

-- Add column to track when confirmation email was sent (for idempotency)
ALTER TABLE public.applications 
ADD COLUMN IF NOT EXISTS confirmation_email_sent_at TIMESTAMPTZ;

-- Create index for performance when querying email status
CREATE INDEX IF NOT EXISTS idx_applications_email_sent 
ON public.applications(confirmation_email_sent_at);

-- ============================================================
-- MIGRATION COMPLETE
-- ============================================================
```

## Steps:

1. Go to your Supabase Dashboard
2. Click **SQL Editor** in the left sidebar
3. Click **"New Query"**
4. Copy the SQL above
5. Paste into the editor
6. Click **"Run"** (or press Ctrl+Enter / Cmd+Enter)
7. You should see: "Success. No rows returned"

✅ Done! The database is now ready for email tracking.

---

**After running this SQL, you can:**
- Deploy the Edge Function (see SENDGRID-SETUP.md)
- Set up SendGrid (see SENDGRID-SETUP.md)
- Test the email flow

