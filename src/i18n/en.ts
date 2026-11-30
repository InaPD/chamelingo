/**
 * All user-facing text lives here so the app can be translated once the launch
 * language is decided. Kid copy: warm, short, max one "!" per message, never "Wrong!".
 */
export const en = {
  appName: 'Camelingo',
  quiz: {
    check: 'Check',
    continue: 'Continue',
    gotIt: 'Got it',
    kind: {
      multipleChoice: 'Choose the right answer',
      trueFalse: 'True or false?',
      matchPairs: 'Match the pairs',
      fillBlank: 'Fill in the blank',
    },
    correctTitles: ['Great job!', 'Nice!', 'You got it!', 'Super!'],
    oopsTitles: ['Almost!', 'Not quite', 'So close'],
    theAnswerIs: 'The answer is',
    tryAgainLater: "We'll try this one again later.",
    inARow: (n: number) => `${n} in a row!`,
  },
} as const
