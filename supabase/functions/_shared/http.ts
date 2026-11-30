import Anthropic from '@anthropic-ai/sdk'
import { QuizAiError } from './quizAi.ts'

export const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

export function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })
}

/** Map errors to parent-safe responses. Retryable = the app may offer "Try again". */
export function errorResponse(e: unknown) {
  if (e instanceof QuizAiError) return json({ error: e.code, message: e.message, retryable: e.code === 'incomplete' }, e.code === 'bad_request' ? 400 : 422)
  if (e instanceof Anthropic.RateLimitError) return json({ error: 'busy', message: 'Kitsi is busy. Try again in a minute.', retryable: true }, 503)
  if (e instanceof Anthropic.APIError) {
    console.error('Claude API error', e.status, e.message)
    return json({ error: 'upstream', message: "Couldn't create the quiz.", retryable: (e.status ?? 500) >= 500 }, 502)
  }
  console.error(e)
  return json({ error: 'internal', message: "Couldn't create the quiz.", retryable: true }, 500)
}
