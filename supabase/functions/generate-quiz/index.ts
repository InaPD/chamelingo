// POST { analysis: { pages, grade, language }, choices: GenerateChoices } → GeneratedQuiz
// Text only: page text from analyze-pages is reused, so redoing a quiz doesn't re-read the photos.
import Anthropic from '@anthropic-ai/sdk'
import { DEFAULT_MODEL, generateQuiz, type GenerateChoices, type PageAnalysis } from '../_shared/quizAi.ts'
import { cors, errorResponse, json } from '../_shared/http.ts'

const client = new Anthropic()

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const { analysis, choices } = (await req.json()) as { analysis: Pick<PageAnalysis, 'pages' | 'grade' | 'language'>; choices: GenerateChoices }
    return json(await generateQuiz(client, analysis, choices, Deno.env.get('CLAUDE_MODEL') ?? DEFAULT_MODEL))
  } catch (e) {
    return errorResponse(e)
  }
})
