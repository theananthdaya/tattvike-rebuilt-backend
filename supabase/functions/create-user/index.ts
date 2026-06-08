import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface CreateUserRequest {
  first_name: string;
  last_name: string;
  contact_email: string;
  role: 'platform_admin' | 'platform_teacher' | 'school_admin' | 'school_teacher' | 'student';
  school_id?: string | null;
  grade?: number | null;
  qualifications?: string;
  experience_years?: number;
  specializations?: string[] | null;
  bio?: string | null;
  contact_phone?: string;
}


/**
 * Check if creator role can create target role
 */
function canCreateRole(creatorRole: string, targetRole: string): boolean {
  // Platform Admin can create: platform_admin, platform_teacher, school_admin
  if (creatorRole === 'platform_admin') {
    return ['platform_admin', 'platform_teacher', 'school_admin'].includes(targetRole);
  }
  
  // School Admin can create: school_teacher, student
  if (creatorRole === 'school_admin') {
    return ['school_teacher', 'student'].includes(targetRole);
  }
  
  return false;
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Get authorization header
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Missing authorization header' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Create Supabase client with service role key
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )

    // Verify the user is authenticated
    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: userError } = await supabaseAdmin.auth.getUser(token)
    
    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Get creator's profile to check role
    const { data: creatorProfile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('role, school_id')
      .eq('id', user.id)
      .single()

    if (profileError || !creatorProfile) {
      return new Response(
        JSON.stringify({ error: 'Creator profile not found' }),
        { 
          status: 404, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Parse request body
    const requestData: CreateUserRequest = await req.json()

    // Validate required fields
    if (!requestData.first_name?.trim() || !requestData.last_name?.trim() || !requestData.contact_email?.trim() || !requestData.role) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: first_name, last_name, contact_email, role' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Check if creator has permission to create this role
    if (!canCreateRole(creatorProfile.role, requestData.role)) {
      return new Response(
        JSON.stringify({ error: `You don't have permission to create users with role: ${requestData.role}` }),
        { 
          status: 403, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // For school_admin, school_teacher, and student, ensure school_id is set
    if (['school_admin', 'school_teacher', 'student'].includes(requestData.role)) {
      // Use creator's school_id if not provided
      if (!requestData.school_id && creatorProfile.school_id) {
        requestData.school_id = creatorProfile.school_id;
      }
      
      if (!requestData.school_id) {
        return new Response(
          JSON.stringify({ error: 'school_id is required for school_admin, school_teacher, and student roles' }),
          { 
            status: 400, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        )
      }
    }

    // Check if email already exists in auth
    const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers()
    const emailExists = existingUsers?.users?.some(u => u.email === requestData.contact_email)
    
    if (emailExists) {
      return new Response(
        JSON.stringify({ error: 'Email already exists' }),
        { 
          status: 409, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Get APP_URL from environment for invitation redirect
    const appUrl = Deno.env.get('APP_URL') || 'http://localhost:8080'
    const redirectTo = `${appUrl}/accept-invitation`

    // Invite user by email - sends invitation email with magic link
    // User will set their own password when they click the invitation link
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.inviteUserByEmail(
      requestData.contact_email,
      {
        data: {
          first_name: requestData.first_name,
          last_name: requestData.last_name,
          username: requestData.contact_email,
          role: requestData.role,
          must_change_password: true, // Flag to ensure password change after first login
          created_by: user.id
        },
        redirectTo: redirectTo
      }
    )

    if (authError || !authData.user?.id) {
      return new Response(
        JSON.stringify({ error: `Failed to invite user: ${authError?.message || 'Unknown error'}` }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Prepare profile data
    const profileData: any = {
      id: authData.user.id,
      first_name: requestData.first_name,
      last_name: requestData.last_name,
      full_name: `${requestData.first_name} ${requestData.last_name}`,
      username: requestData.contact_email,
      role: requestData.role,
      contact_email: requestData.contact_email,
      contact_phone: requestData.contact_phone || null,
      status: 'active',
      created_by: user.id,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }

    // Add role-specific fields
    if (requestData.school_id) {
      profileData.school_id = requestData.school_id;
    }
    if (requestData.grade !== undefined) {
      profileData.grade = requestData.grade;
    }
    if (requestData.qualifications) {
      profileData.qualifications = requestData.qualifications;
    }
    if (requestData.experience_years !== undefined) {
      profileData.experience_years = requestData.experience_years;
    }
    if (requestData.specializations && requestData.specializations.length > 0) {
      profileData.specializations = requestData.specializations;
    }
    if (requestData.bio) {
      profileData.bio = requestData.bio;
    }

    // Create profile
    const { data: createdProfile, error: profileCreateError } = await supabaseAdmin
      .from('profiles')
      .insert(profileData)
      .select()
      .single()

    if (profileCreateError) {
      // Rollback: delete auth user if profile creation fails
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id)
      
      return new Response(
        JSON.stringify({ error: `Failed to create profile: ${profileCreateError.message}` }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    return new Response(
      JSON.stringify({ 
        success: true,
        user: createdProfile,
        message: 'Invitation email sent successfully'
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Error in create-user:', error)
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})

