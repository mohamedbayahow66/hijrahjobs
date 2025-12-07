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

