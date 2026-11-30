import type { ChildProfile, QuizSet } from './types'

/** Mock data until Supabase is wired. Same shapes the backend will return. */
export const waterCycleSet: QuizSet = {
  id: 'set-water-cycle',
  accountId: 'acc-demo',
  title: 'The Water Cycle',
  subject: 'science',
  grade: 'Grade 3',
  topics: ['Evaporation', 'Clouds', 'Rain'],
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
    {
      id: 't2',
      type: 'trueFalse',
      prompt: 'Clouds are made of tiny drops of water.',
      answer: true,
      explanation: 'When vapour cools, it turns into tiny drops that make clouds.',
    },
    {
      id: 't3',
      type: 'matchPairs',
      prompt: 'Match each word to what it means',
      pairs: [
        { left: 'Evaporation', right: 'Water turns into vapour' },
        { left: 'Condensation', right: 'Vapour turns into clouds' },
        { left: 'Precipitation', right: 'Water falls as rain or snow' },
      ],
    },
    {
      id: 't4',
      type: 'fillBlank',
      prompt: 'Fill in the missing word',
      sentence: 'When water vapour cools down, it turns into ___.',
      answer: 'clouds',
      wordBank: ['clouds', 'sand', 'fire', 'ice cream'],
      explanation: 'Cool vapour turns into tiny drops that group together as clouds.',
    },
    {
      id: 't5',
      type: 'multipleChoice',
      prompt: 'What happens when water vapour cools down high in the sky?',
      options: ['It disappears', 'It turns into clouds', 'It gets hotter', 'It turns into sand'],
      correctIndex: 1,
      explanation: 'Cooling turns vapour back into tiny water drops, which make clouds.',
    },
    {
      id: 't6',
      type: 'trueFalse',
      prompt: 'Rain flows into rivers and back to the sea.',
      answer: true,
      explanation: 'Rivers carry rain back to the sea, and the cycle starts again.',
    },
  ],
}

export const demoChildren: ChildProfile[] = [
  { id: 'c1', accountId: 'acc-demo', nickname: 'Mila', avatar: 0, roundsFinished: 3, crownStylesEarned: [], streakDays: 4 },
  { id: 'c2', accountId: 'acc-demo', nickname: 'Luka', avatar: 3, roundsFinished: 6, crownStylesEarned: [], streakDays: 2 },
  { id: 'c3', accountId: 'acc-demo', nickname: 'Ana', avatar: 6, roundsFinished: 15, crownStylesEarned: ['daisy', 'sunflower'], streakDays: 9 },
]
