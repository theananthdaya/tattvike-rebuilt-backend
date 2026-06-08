import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

function extractDomain(email: string): string {
  const at = email.indexOf('@')
  return at >= 0 ? email.slice(at + 1).toLowerCase() : ''
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing authorization header' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { autoRefreshToken: false, persistSession: false } }
    )

    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: userError } = await supabase.auth.getUser(token)
    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const body = await req.json()
    // #region agent log (Supabase Edge Function logs - check Dashboard > Edge Functions > Logs)
    console.log(JSON.stringify({ message: 'complete_student_registration_body', bodyKeys: Object.keys(body ?? {}), hasFirst: !!body?.first_name, hasLast: !!body?.last_name, grade: body?.grade, hypothesisId: 'H3' }))
    // #endregion
    const signupType = body.signupType as string
    const firstName = (body.first_name ?? '').trim()
    const lastName = (body.last_name ?? '').trim()
    const grade = body.grade

    if (!firstName || !lastName || grade == null || grade < 1 || grade > 12) {
      return new Response(JSON.stringify({ error: 'Missing or invalid first_name, last_name, or grade' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    let schoolId: string | null = null
    let finalGrade = grade
    let schoolDisplayName: string | null = null
    let schoolDisplayAddress: string | null = null
    let createPendingRequest = false
    let requestSchoolId: string | null = null
    let requestGrade = grade

    if (signupType === 'b2c') {
      const boardId = body.board_id
      if (!boardId) {
        return new Response(JSON.stringify({ error: 'board_id required for B2C' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
      }
      const { data: tattvikGroup } = await supabase.from('groups').select('id').eq('title', 'Tattvik').maybeSingle()
      if (!tattvikGroup?.id) {
        return new Response(JSON.stringify({ error: 'Tattvik group not configured' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
      }
      const { data: school } = await supabase.from('schools').select('id').eq('group_id', tattvikGroup.id).eq('board_id', boardId).eq('status', 'active').maybeSingle()
      if (!school) {
        return new Response(JSON.stringify({ error: 'No Tattvik school found for this board' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
      }
      const { data: schoolGrade } = await supabase.from('school_grades').select('grade').eq('school_id', school.id).eq('grade', grade).eq('status', 'active').maybeSingle()
      if (!schoolGrade) {
        return new Response(JSON.stringify({ error: 'Invalid grade for this board' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
      }
      schoolId = school.id
      finalGrade = grade
      schoolDisplayName = body.school_display_name ? String(body.school_display_name).trim() || null : null
      schoolDisplayAddress = body.school_display_address ? String(body.school_display_address).trim() || null : null
    } else if (signupType === 'b2b2c') {
      const reqSchoolId = body.school_id
      if (!reqSchoolId) {
        return new Response(JSON.stringify({ error: 'school_id required for B2B2C' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
      }
      const { data: school } = await supabase.from('schools').select('id, allowed_email_domain, group_id').eq('id', reqSchoolId).eq('status', 'active').single()
      if (!school) {
        return new Response(JSON.stringify({ error: 'School not found' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
      }
      const { data: tattvikGroup } = await supabase.from('groups').select('id').eq('title', 'Tattvik').maybeSingle()
      const isTattvikSchool = tattvikGroup && school.group_id === tattvikGroup.id
      if (isTattvikSchool) {
        return new Response(JSON.stringify({ error: 'Cannot use B2B2C path for Tattvik default school' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
      }
      const { data: schoolGrade } = await supabase.from('school_grades').select('grade').eq('school_id', school.id).eq('grade', grade).eq('status', 'active').maybeSingle()
      if (!schoolGrade) {
        return new Response(JSON.stringify({ error: 'Invalid grade for this school' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
      }
      const emailDomain = extractDomain(user.email ?? '')
      const allowedDomain = school.allowed_email_domain ? String(school.allowed_email_domain).toLowerCase().trim() : null
      if (allowedDomain && emailDomain === allowedDomain) {
        schoolId = school.id
        finalGrade = grade
      } else {
        createPendingRequest = true
        requestSchoolId = school.id
        requestGrade = grade
      }
    } else {
      return new Response(JSON.stringify({ error: 'Invalid signupType' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const now = new Date().toISOString()
    const profileData: Record<string, unknown> = {
      id: user.id,
      first_name: firstName,
      last_name: lastName,
      full_name: `${firstName} ${lastName}`.trim(),
      username: user.email ?? user.id,
      role: 'student',
      contact_email: user.email ?? null,
      status: 'active',
      created_at: now,
      updated_at: now,
      grade: finalGrade,
      school_id: schoolId,
      school_display_name: schoolDisplayName,
      school_display_address: schoolDisplayAddress
    }

    const existing = await supabase.from('profiles').select('id').eq('id', user.id).maybeSingle()
    // #region agent log (Supabase Edge Function logs)
    console.log(JSON.stringify({ message: 'existing_profile_check', hasExisting: !!existing.data, hypothesisId: 'H1' }))
    // #endregion
    let profileRow: Record<string, unknown>

    if (existing.data) {
      const { id: _id, created_at: _createdAt, ...updatePayload } = profileData
      // #region agent log
      console.log(JSON.stringify({ message: 'update_branch', updatePayloadKeys: Object.keys(updatePayload), hypothesisId: 'H5' }))
      // #endregion
      const { data: updated, error: updateError } = await supabase
        .from('profiles')
        .update(updatePayload)
        .eq('id', user.id)
        .select()
        .single()
      if (updateError) {
        console.log(JSON.stringify({ message: 'update_error', error: updateError.message, hypothesisId: 'H5' }))
        return new Response(JSON.stringify({ error: `Failed to update profile: ${updateError.message}` }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
      }
      profileRow = updated as Record<string, unknown>
      console.log(JSON.stringify({ message: 'update_success', profileFirst: (profileRow as { first_name?: string }).first_name, hypothesisId: 'H5' }))
    } else {
      // #region agent log
      console.log(JSON.stringify({ message: 'insert_branch', hypothesisId: 'H5' }))
      // #endregion
      const { data: inserted, error: insertError } = await supabase.from('profiles').insert(profileData).select().single()
      if (insertError) {
        console.log(JSON.stringify({ message: 'insert_error', error: insertError.message, hypothesisId: 'H5' }))
        return new Response(JSON.stringify({ error: `Failed to create profile: ${insertError.message}` }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
      }
      profileRow = inserted as Record<string, unknown>
    }

    let pendingApproval = false
    if (createPendingRequest && requestSchoolId) {
      await supabase.from('student_registration_request').insert({
        user_id: user.id,
        school_id: requestSchoolId,
        requested_grade: requestGrade,
        status: 'pending',
        requested_at: now,
        email: user.email ?? null,
        first_name: firstName,
        last_name: lastName,
        created_at: now,
        updated_at: now
      })
      pendingApproval = true
    }

    return new Response(
      JSON.stringify({
        success: true,
        profile: profileRow,
        message: pendingApproval ? 'Registration submitted. Your school admin will approve your request shortly.' : 'Registration complete.',
        pendingApproval
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
