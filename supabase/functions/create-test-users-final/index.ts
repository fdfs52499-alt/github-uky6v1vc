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

    const results: any[] = [];

    for (const user of users) {
      try {
        // Try to create user
        const { data, error } = await supabase.auth.admin.createUser({
          email: user.email,
          password: user.password,
          email_confirm: true,
        });

        let userId: string | null = null;

        if (error) {
          if (error.message.includes("already exists")) {
            // User exists, find their ID
            const { data: existingUsers } = await supabase.auth.admin.listUsers();
            const existing = existingUsers.users.find(u => u.email === user.email);
            if (existing) {
              userId = existing.id;
            }
          } else {
            results.push({
              email: user.email,
              status: "error",
              message: error.message,
            });
            continue;
          }
        } else if (data.user) {
          userId = data.user.id;
        }

        if (!userId) {
          results.push({
            email: user.email,
            status: "error",
            message: "Could not determine user ID",
          });
          continue;
        }

        // Delete existing profile if any
        await supabase.from("profiles").delete().eq("user_id", userId);

        // Create new profile
        const { data: profileData, error: profileError } = await supabase
          .from("profiles")
          .insert([
            {
              user_id: userId,
              full_name: user.fullName,
              email: user.email,
              role: user.role,
            },
          ])
          .select();

        if (profileError) {
          results.push({
            email: user.email,
            userId: userId,
            status: "profile_error",
            message: profileError.message,
          });
        } else {
          results.push({
            email: user.email,
            userId: userId,
            status: "success",
            profile: profileData?.[0],
          });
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
          },
          {
            email: "manager@test.com",
            password: "test@test.com",
            role: "manager",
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
