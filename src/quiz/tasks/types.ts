export interface TaskViewProps<T> {
  task: T
  /** True once Check was pressed; the view then shows correct/wrong states. */
  checked: boolean
  /** Report whether an answer is chosen and whether it is right. */
  onAnswer: (answer: { ready: boolean; correct: boolean; given?: string }) => void
}
