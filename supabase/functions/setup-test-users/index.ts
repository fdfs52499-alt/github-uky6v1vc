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

    const users = [
      {
        email: "test@test.com",
        password: "test@test.com",
        fullName: "Test Admin",
        role: "admin",
      },
      {
        email: "manager@test.com",
        password: "test@test.com",
        fullName: "Test Manager",
        role: "manager",
      },
    ];

    const results = [];

    for (const user of users) {
      try {
        // Check if user exists
        const { data: existingUsers } = await supabase.auth.admin.listUsers();
        const userExists = existingUsers.users.some(u => u.email === user.email);

        let userId: string;

        if (userExists) {
          const existing = existingUsers.users.find(u => u.email === user.email);
          userId = existing!.id;
          results.push({
            email: user.email,
            status: "already_exists",
            userId: userId,
          });
        } else {
          // Create new user
          const { data, error } = await supabase.auth.admin.createUser({
            email: user.email,
            password: user.password,
            email_confirm: true,
          });

          if (error || !data.user) {
            results.push({
              email: user.email,
              status: "error",
              message: error?.message || "Failed to create user",
            });
            continue;
          }

          userId = data.user.id;
          results.push({
            email: user.email,
            status: "created",
            userId: userId,
          });
        }

        // Create or update profile
        const { error: profileError } = await supabase
          .from("profiles")
          .upsert(
            {
              user_id: userId,
              full_name: user.fullName,
              email: user.email,
              role: user.role,
            },
            { onConflict: "user_id" }
          );

        if (profileError) {
          console.error("Profile error for", user.email, profileError);
        }
      } catch (error: any) {
        results.push({
          email: user.email,
          status: "error",
          message: error.message,
        });
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "Test users setup completed",
        results: results,
        credentials: [
          {
            email: "test@test.com",
            password: "test@test.com",
            role: "admin",
            description: "Has full access to all features",
          },
          {
            email: "manager@test.com",
            password: "test@test.com",
            role: "manager",
            description: "Has limited access (no Finance, Currency, Reviews)",
          },
        ],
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
