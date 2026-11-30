import type { FillBlankTask, MatchPairsTask, MultipleChoiceTask, PageAnalysis, TrueFalseTask } from '../domain/types'

/** Sample content used while the AI isn't connected (preview builds). */
export const mockAnalysis: PageAnalysis = {
  readable: true,
  unreadableReason: '',
  language: 'English',
  subject: 'science',
  grade: 'Grade 3',
  title: 'The Water Cycle',
  topics: ['Evaporation', 'Clouds', 'Rain'],
  suggestedTypes: ['multipleChoice', 'matchPairs', 'fillBlank'],
  warnings: [],
  pages: [
    {
      page: 1,
      text: 'The Water Cycle. The sun heats water in seas, rivers and lakes. The water turns into vapour and rises into the sky. This is called evaporation. High in the sky the air is cold. The vapour cools down and turns into tiny drops of water. The drops group together and make clouds. This is called condensation. When the drops get too heavy, they fall as rain or snow. This is called precipitation. Rain flows into rivers and back to the sea, and the cycle starts again.',
    },
  ],
}

const q = (s: string) => ({ sourceQuote: s, sourcePage: 1 })

export const mockPool = {
  multipleChoice: [
    { prompt: 'What makes water rise up into the sky?', options: ['The wind', 'Heat from the sun', 'The moon', 'Rain'], correctIndex: 1, explanation: 'The sun warms the water and it turns into vapour.', ...q('The sun heats water in seas, rivers and lakes.') },
    { prompt: 'What happens when water vapour cools down high in the sky?', options: ['It disappears', 'It turns into clouds', 'It gets hotter', 'It turns into sand'], correctIndex: 1, explanation: 'Cool vapour turns into tiny drops that make clouds.', ...q('The vapour cools down and turns into tiny drops of water.') },
    { prompt: 'What is it called when water falls as rain or snow?', options: ['Evaporation', 'Condensation', 'Precipitation'], correctIndex: 2, explanation: 'Falling rain or snow is precipitation.', ...q('This is called precipitation.') },
    { prompt: 'Where does rain go after it falls?', options: ['Into rivers and back to the sea', 'Up to the sun', 'Into the clouds again right away'], correctIndex: 0, explanation: 'Rivers carry rain back to the sea.', ...q('Rain flows into rivers and back to the sea') },
  ] as Omit<MultipleChoiceTask, 'id' | 'type'>[],
  trueFalse: [
    { prompt: 'Clouds are made of tiny drops of water.', answer: true, explanation: 'Vapour cools into tiny drops that make clouds.', ...q('The drops group together and make clouds.') },
    { prompt: 'High in the sky the air is hot.', answer: false, explanation: 'High in the sky the air is cold.', ...q('High in the sky the air is cold.') },
    { prompt: 'Rain flows into rivers and back to the sea.', answer: true, explanation: 'Then the cycle starts again.', ...q('Rain flows into rivers and back to the sea') },
  ] as Omit<TrueFalseTask, 'id' | 'type'>[],
  matchPairs: [
    { prompt: 'Match each word to what it means', pairs: [{ left: 'Evaporation', right: 'Water turns into vapour' }, { left: 'Condensation', right: 'Vapour turns into clouds' }, { left: 'Precipitation', right: 'Water falls as rain or snow' }], explanation: 'These are the three steps of the water cycle.', ...q('This is called evaporation.') },
  ] as Omit<MatchPairsTask, 'id' | 'type'>[],
  fillBlank: [
    { prompt: 'Fill in the missing word', sentence: 'When water vapour cools down, it turns into ___.', answer: 'clouds', wordBank: ['clouds', 'sand', 'fire', 'ice cream'], explanation: 'Cool vapour makes tiny drops that group into clouds.', ...q('The drops group together and make clouds.') },
    { prompt: 'Fill in the missing word', sentence: 'The ___ heats water in seas, rivers and lakes.', answer: 'sun', wordBank: ['sun', 'moon', 'snow'], explanation: 'Heat from the sun starts the water cycle.', ...q('The sun heats water in seas, rivers and lakes.') },
  ] as Omit<FillBlankTask, 'id' | 'type'>[],
}
