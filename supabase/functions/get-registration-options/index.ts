import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { autoRefreshToken: false, persistSession: false } }
    )

    const [{ data: groups }, { data: boards }] = await Promise.all([
      supabase.from('groups').select('id, title').eq('title', 'Tattvik').maybeSingle(),
      supabase.from('boards').select('id, title').order('title', { ascending: true })
    ])

    const tattvikGroupId = groups?.id ?? null
    const schoolsExcludingTattvik = tattvikGroupId
      ? (await supabase.from('schools').select('id, title, board_id').neq('group_id', tattvikGroupId).eq('status', 'active').order('title', { ascending: true })).data ?? []
      : (await supabase.from('schools').select('id, title, board_id').eq('status', 'active').order('title', { ascending: true })).data ?? []

    const tattvikSchoolsByBoard: Record<string, { schoolId: string; title: string; grades: number[] }> = {}
    if (tattvikGroupId) {
      const { data: tattvikSchools } = await supabase.from('schools').select('id, title, board_id').eq('group_id', tattvikGroupId).eq('status', 'active')
      for (const s of tattvikSchools ?? []) {
        if (!s.board_id) continue
        const { data: grades } = await supabase.from('school_grades').select('grade').eq('school_id', s.id).eq('status', 'active')
        const gradeList = (grades ?? []).map((g: { grade: number }) => g.grade).sort((a, b) => a - b)
        tattvikSchoolsByBoard[s.board_id] = { schoolId: s.id, title: s.title, grades: gradeList }
      }
    }

    const schoolsWithGrades: Record<string, number[]> = {}
    for (const s of schoolsExcludingTattvik) {
      const { data: grades } = await supabase.from('school_grades').select('grade').eq('school_id', s.id).eq('status', 'active')
      schoolsWithGrades[s.id] = (grades ?? []).map((g: { grade: number }) => g.grade).sort((a: number, b: number) => a - b)
    }

    return new Response(
      JSON.stringify({
        boards: boards ?? [],
        schools: schoolsExcludingTattvik,
        schoolsWithGrades,
        tattvikSchoolsByBoard
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    return new Response(
      JSON.stringify({ error: String(err) }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
