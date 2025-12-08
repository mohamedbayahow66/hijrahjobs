// Supabase Edge Function: Send Welcome Email
// Sends welcome email when user signs up (job seeker or employer)

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const LOOPS_API_URL = "https://app.loops.so/api/v1/transactional";

interface WelcomeEmailData {
  userId: string;
  email: string;
  fullName: string;
  role: 'job_seeker' | 'employer';
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST",
        "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
      },
    });
  }

  try {
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405,
        headers: { "Content-Type": "application/json" },
      });
    }

    const { userId, email, fullName, role }: WelcomeEmailData = await req.json();

    if (!userId || !email || !fullName || !role) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    console.log(`Processing welcome email for user: ${email}, role: ${role}`);

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? Deno.env.get("SUPABASE_PROJECT_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_ANON_KEY");

    if (!supabaseUrl || !supabaseServiceKey) {
      console.error("Missing Supabase environment variables");
      return new Response(JSON.stringify({ error: "Server configuration error" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const loopsApiKey = Deno.env.get("LOOPS_API_KEY");
    const fromEmail = Deno.env.get("FROM_EMAIL") || "[email protected]";

    if (!loopsApiKey) {
      console.error("Missing Loops API key");
      return new Response(JSON.stringify({ error: "Email service not configured" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    const firstName = fullName.split(" ")[0] || fullName;
    const roleName = role === 'job_seeker' ? 'Job Seeker' : 'Employer';
    const subject = `Welcome to HijrahJobs, ${firstName}!`;
    
    const htmlBody = `
      <p>Hi ${firstName},</p>
      <p>Welcome to <strong>HijrahJobs</strong>! We're excited to have you join our community.</p>
      <p>You've signed up as a <strong>${roleName}</strong>. Here's what you can do next:</p>
      ${role === 'job_seeker' 
        ? '<ul><li>Complete your profile to increase your visibility</li><li>Browse Islamic-friendly jobs</li><li>Apply to positions with visa sponsorship</li></ul>'
        : '<ul><li>Complete your company profile</li><li>Post job openings</li><li>Find qualified candidates</li></ul>'
      }
      <p>Get started by completing your profile to make the most of your HijrahJobs experience.</p>
      <p>— The HijrahJobs Team</p>
    `;

    const textBody = `Hi ${firstName},\n\nWelcome to HijrahJobs! We're excited to have you join our community.\n\nYou've signed up as a ${roleName}. Get started by completing your profile.\n\n— The HijrahJobs Team`;

    // Send email via Loops API
    const loopsResponse = await fetch(LOOPS_API_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${loopsApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        transactionalId: "welcome-email",
        email: email,
        dataVariables: {
          firstName: firstName,
          role: roleName,
        },
        subject: subject,
        htmlBody: htmlBody,
        textBody: textBody,
        from: fromEmail,
      }),
    });

    if (!loopsResponse.ok) {
      const errorText = await loopsResponse.text();
      console.error("Loops API error:", loopsResponse.status, errorText);
      return new Response(JSON.stringify({ error: "Failed to send email", details: errorText }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    console.log(`Welcome email sent successfully to ${email}`);

    return new Response(JSON.stringify({ ok: true, message: "Welcome email sent successfully" }), {
      status: 200,
      headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
    });
  } catch (error) {
    console.error("Unexpected error:", error);
    return new Response(JSON.stringify({ error: "Internal server error", message: error instanceof Error ? error.message : "Unknown error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});

