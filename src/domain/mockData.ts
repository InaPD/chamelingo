import type { QuizSet } from './types'

/** Mock data until Supabase is wired. Same shapes the backend will return. */
export const waterCycleSet: QuizSet = {
  id: 'set-water-cycle',
  accountId: 'acc-demo',
  title: 'The Water Cycle',
  subject: 'science',
  grade: 'Grade 3',
  topics: ['Evaporation', 'Clouds'],
  difficulty: 'medium',
  pages: [],
  createdAt: '2026-11-30T10:00:00Z',
  tasks: [
    {
      id: 't1',
      type: 'multipleChoice',
      prompt: 'What makes water rise up into the sky?',
      options: ['The wind', 'Heat from the sun', 'The moon', 'Rain'],
      correctIndex: 1,
      explanation: 'The sun warms the water and it turns into vapour.',
    },
  ],
}
