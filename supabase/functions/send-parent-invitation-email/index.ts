import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Missing authorization header" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    const token = authHeader.replace("Bearer ", "");
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser(token);
    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const profile = await supabase.from("profiles").select("role, first_name, last_name").eq("id", user.id).maybeSingle();
    const row = profile.data;
    if (!row || row.role !== "parent") {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const studentEmail = typeof body.studentEmail === "string" ? body.studentEmail.trim() : "";
    const linkingCode = typeof body.linkingCode === "string" ? body.linkingCode.trim() : "";
    if (!studentEmail || !linkingCode) {
      return new Response(JSON.stringify({ error: "Missing studentEmail or linkingCode" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const parentName = [row.first_name, row.last_name].filter(Boolean).join(" ") || "A parent";

    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    const FROM_EMAIL = Deno.env.get("PARENT_INVITATION_FROM") || "Tattvik <onboarding@resend.dev>";

    if (!RESEND_API_KEY) {
      console.warn("RESEND_API_KEY not set; skipping parent invitation email");
      return new Response(
        JSON.stringify({ sent: false, message: "Email not configured" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const html = `
      <p>Hi,</p>
      <p><strong>${parentName}</strong> has requested to link to your Tattvik account so they can view your learning progress and chat activity.</p>
      <p>Your linking code is: <strong style="font-size:1.25em;letter-spacing:0.1em;">${linkingCode}</strong></p>
      <p>Enter this code in the Tattvik app under My Children → Link a child → Enter linking code. The code expires in 24 hours.</p>
      <p>If you did not expect this, you can ignore this email.</p>
      <p>— Tattvik</p>
    `;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: [studentEmail],
        subject: "Your Tattvik linking code",
        html,
      }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      console.error("Resend error", res.status, data);
      return new Response(
        JSON.stringify({ sent: false, error: (data as { message?: string }).message || "Failed to send email" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ sent: true }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
