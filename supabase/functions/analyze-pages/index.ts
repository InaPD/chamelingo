// POST { images: [{ mediaType, base64 }] } → PageAnalysis
// Secrets: ANTHROPIC_API_KEY (required), CLAUDE_MODEL (optional).
// TODO before launch: require a signed-in user (Supabase auth) and count pages against the monthly limit.
import Anthropic from '@anthropic-ai/sdk'
import { analyzePages, DEFAULT_MODEL, type ImageInput } from '../_shared/quizAi.ts'
import { cors, errorResponse, json } from '../_shared/http.ts'

const client = new Anthropic()
const MAX_PAGES = 10

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const { images } = (await req.json()) as { images: ImageInput[] }
    if (!Array.isArray(images) || images.length === 0) return json({ error: 'bad_request', message: 'Add at least one page.' }, 400)
    if (images.length > MAX_PAGES) return json({ error: 'bad_request', message: 'Pick up to 10 pages.' }, 400)
    return json(await analyzePages(client, images, Deno.env.get('CLAUDE_MODEL') ?? DEFAULT_MODEL))
  } catch (e) {
    return errorResponse(e)
  }
})
