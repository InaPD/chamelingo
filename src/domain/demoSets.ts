import type { QuizSet } from './types'

/** Extra demo sets so the library, results and progress screens have something to show. */
export const plantsSet: QuizSet = {
  id: 'set-plant-parts',
  accountId: 'acc-demo',
  title: 'Parts of a Plant',
  subject: 'science',
  grade: 'Grade 2',
  topics: ['Roots', 'Leaves', 'Flowers'],
  difficulty: 'easy',
  pages: [],
  createdAt: '2026-11-22T16:00:00Z',
  tasks: [
    { id: 'p1', type: 'multipleChoice', prompt: 'Which part of the plant takes in water from the soil?', options: ['The roots', 'The flower', 'The leaves'], correctIndex: 0, explanation: 'Roots drink water from the soil.', sourceQuote: 'The roots take in water from the soil.', sourcePage: 1 },
    { id: 'p2', type: 'trueFalse', prompt: 'Leaves use sunlight to make food for the plant.', answer: true, explanation: 'Leaves make food with sunlight.', sourceQuote: 'Leaves use sunlight to make food.', sourcePage: 1 },
    { id: 'p3', type: 'fillBlank', prompt: 'Fill in the missing word', sentence: 'The ___ holds the plant up.', answer: 'stem', wordBank: ['stem', 'flower', 'seed'], explanation: 'The stem holds the plant up and carries water.', sourceQuote: 'The stem holds the plant up.', sourcePage: 1 },
    { id: 'p4', type: 'matchPairs', prompt: 'Match each part to its job', pairs: [{ left: 'Roots', right: 'Take in water' }, { left: 'Leaves', right: 'Make food' }, { left: 'Flower', right: 'Makes seeds' }], explanation: 'Each part has its own job.', sourceQuote: 'The flower makes seeds.', sourcePage: 1 },
    { id: 'p5', type: 'multipleChoice', prompt: 'What grows into a new plant?', options: ['A leaf', 'A seed', 'A stone'], correctIndex: 1, explanation: 'A seed grows into a new plant.', sourceQuote: 'A seed grows into a new plant.', sourcePage: 1 },
  ],
}

export const fractionsSet: QuizSet = {
  id: 'set-fractions',
  accountId: 'acc-demo',
  title: 'Halves and Quarters',
  subject: 'maths',
  grade: 'Grade 3',
  topics: ['Halves', 'Quarters'],
  difficulty: 'medium',
  pages: [],
  createdAt: '2026-11-26T17:30:00Z',
  tasks: [
    { id: 'f1', type: 'multipleChoice', prompt: 'A pizza is cut into 4 equal parts. What is one part called?', options: ['A half', 'A quarter', 'A third'], correctIndex: 1, explanation: 'One of 4 equal parts is a quarter.', sourceQuote: 'One of four equal parts is called a quarter.', sourcePage: 1 },
    { id: 'f2', type: 'trueFalse', prompt: 'Two quarters make one half.', answer: true, explanation: 'Two quarters are the same as one half.', sourceQuote: 'Two quarters make one half.', sourcePage: 1 },
    { id: 'f3', type: 'fillBlank', prompt: 'Fill in the missing word', sentence: 'When we cut a shape into 2 equal parts, each part is a ___.', answer: 'half', wordBank: ['half', 'quarter', 'whole'], explanation: 'Two equal parts are halves.', sourceQuote: 'Each of two equal parts is a half.', sourcePage: 1 },
    { id: 'f4', type: 'trueFalse', prompt: 'A quarter is bigger than a half.', answer: false, explanation: 'A half is bigger than a quarter.', sourceQuote: 'A half is bigger than a quarter.', sourcePage: 1 },
    { id: 'f5', type: 'multipleChoice', prompt: 'How many quarters make a whole?', options: ['2', '3', '4'], correctIndex: 2, explanation: 'Four quarters make a whole.', sourceQuote: 'Four quarters make one whole.', sourcePage: 1 },
  ],
}
