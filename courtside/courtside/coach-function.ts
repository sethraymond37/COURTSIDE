// Supabase Edge Function "coach". Secrets: GEMINI_API_KEY, ALLOWED_EMAILS
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-region, x-supabase-api-version' }
const reply = (body: object, status = 200) => Response.json(body, { status, headers: cors })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  // only listed, signed-in people can spend the API credit
  const who = await fetch(`${Deno.env.get('SUPABASE_URL')}/auth/v1/user`, { headers: { Authorization: req.headers.get('Authorization') ?? '', apikey: req.headers.get('apikey') ?? '' } })
  const email = who.ok ? (await who.json()).email?.toLowerCase() : ''
  const allowed = (Deno.env.get('ALLOWED_EMAILS') ?? '').toLowerCase().split(',').map((e) => e.trim())
  if (!email || !allowed.includes(email)) return reply({ error: 'This account is not allowed to use the AI coach.' }, 403)

  const { prompt, video } = await req.json()
  if (typeof prompt !== 'string' || prompt.length > 100000) return reply({ error: 'Question too long.' }, 400)
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent', {
    method: 'POST',
    headers: { 'x-goog-api-key': Deno.env.get('GEMINI_API_KEY')!, 'content-type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: video ? [video, { text: prompt }] : [{ text: prompt }] }],
      // low resolution keeps long YouTube sections inside the free limit
      generationConfig: video?.file_data ? { mediaResolution: 'MEDIA_RESOLUTION_LOW' } : {},
    }),
  })
  const out = await res.json()
  if (!res.ok) return reply({ error: res.status === 429 ? 'Free limit reached. Try again later.' : out.error?.message ?? 'The AI service failed.' }, 502)
  const answer = (out.candidates?.[0]?.content?.parts ?? []).filter((p: any) => !p.thought).map((p: any) => p.text ?? '').join('')
  return answer ? reply({ answer, watched: !!video }) : reply({ error: 'No answer came back. Try rewording.' }, 502)
})
