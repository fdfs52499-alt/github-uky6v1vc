import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !supabaseServiceKey) {
      return new Response(
        JSON.stringify({ error: "Missing environment variables" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Check if user already exists
    const { data: existingUsers } = await supabase.auth.admin.listUsers();
    const userExists = existingUsers.users.some(u => u.email === "test@test.com");

    let userId: string;

    if (userExists) {
      // Find existing user
      const existing = existingUsers.users.find(u => u.email === "test@test.com");
      userId = existing!.id;
      console.log("User already exists:", userId);
    } else {
      // Create new user
      const { data, error } = await supabase.auth.admin.createUser({
        email: "test@test.com",
        password: "test@test.com",
        email_confirm: true,
      });

      if (error || !data.user) {
        return new Response(
          JSON.stringify({ error: error?.message || "Failed to create user" }),
          {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }

      userId = data.user.id;
      console.log("User created:", userId);
    }

    // Create or update profile
    const { error: profileError } = await supabase
      .from("profiles")
      .upsert(
        {
          user_id: userId,
          full_name: "Test User",
          email: "test@test.com",
          role: "admin",
        },
        { onConflict: "user_id" }
      );

    if (profileError) {
      console.error("Profile error:", profileError);
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "Test user ready",
        email: "test@test.com",
        password: "test@test.com",
        role: "admin",
        userId: userId,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
